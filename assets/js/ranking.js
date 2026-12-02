(() => {
  const rankingPage = document.querySelector(".rankingPage");
  if (!rankingPage) return;

  const coversBaseUrl = (rankingPage.dataset.coversBase || "").replace(
    /\/+$/,
    "",
  );
  const spriteUrl = rankingPage.dataset.spriteUrl || "/img/svg/ranking.svg";

  const rankingCountBadge = document.getElementById("rankingCountBadge");
  const rankingUpdated = document.getElementById("rankingUpdated");
  const rankingSummary = document.getElementById("rankingSummary");
  const rankingStatus = document.getElementById("rankingStatus");
  const rankingTopGrid = document.getElementById("rankingTopGrid");
  const rankingRestGrid = document.getElementById("rankingRestGrid");
  const rankingEmpty = document.getElementById("rankingEmpty");
  const rankingEmptyText = document.getElementById("rankingEmptyText");
  const rankingPagination = document.getElementById("rankingPagination");

  const periodButtons = Array.from(
    rankingPage.querySelectorAll("button[data-period]"),
  );
  const limitButtons = Array.from(
    rankingPage.querySelectorAll("button[data-limit]"),
  );

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  );

  const periodLabels = {
    days7: "últimos 7 días",
    days21: "últimos 21 días",
    days30: "últimos 30 días",
  };

  // Pestaña 1 muestra Top 3 + 16 tarjetas (19 en total, filas exactas de 2 y 4).
  // Pestañas 2+ muestran 20 tarjetas por pestaña.
  const firstPageSize = 19;
  const nextPageSize = 20;

  const rankingState = {
    period: "days7",
    limit: "top10",
    page: 1,
  };

  function parseJsonScript(elementId, fallback) {
    const el = document.getElementById(elementId);
    if (!el) return fallback;
    const raw = (el.textContent || "").trim();
    if (!raw || raw === "null") return fallback;
    try {
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  const rankingData = parseJsonScript("rankingData", null);
  const novelsById = parseJsonScript("rankingNovelsData", {}) || {};

  function createSvgIcon(symbolId, className, size) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", className);
    svg.setAttribute("width", String(size));
    svg.setAttribute("height", String(size));
    svg.setAttribute("aria-hidden", "true");

    const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
    use.setAttribute("href", `${spriteUrl}#${symbolId}`);
    svg.append(use);
    return svg;
  }

  function renderUpdatedDate() {
    if (!rankingUpdated) return;

    const rawUpdatedAt =
      rankingData && typeof rankingData.updatedAt === "string"
        ? rankingData.updatedAt
        : "";
    if (!rawUpdatedAt) {
      rankingUpdated.hidden = true;
      rankingUpdated.replaceChildren();
      return;
    }

    const parsedDate = new Date(rawUpdatedAt);
    if (Number.isNaN(parsedDate.getTime())) {
      rankingUpdated.hidden = true;
      rankingUpdated.replaceChildren();
      return;
    }

    const isoDay = parsedDate.toISOString().slice(0, 10);
    const formattedDate = new Intl.DateTimeFormat("es", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }).format(parsedDate);

    const icon = createSvgIcon("iconCalendar", "rankingUpdatedIcon", 16);
    const labelPrefix = document.createTextNode("Actualizado el ");
    const timeEl = document.createElement("time");
    timeEl.setAttribute("datetime", isoDay);
    timeEl.textContent = formattedDate;

    rankingUpdated.replaceChildren(icon, labelPrefix, timeEl);
    rankingUpdated.hidden = false;
  }

  function getPeriodEntries(periodKey) {
    const rawEntries = rankingData?.periods?.[periodKey];
    if (!Array.isArray(rawEntries)) return [];

    const validEntries = [];
    for (const entry of rawEntries) {
      if (!entry || typeof entry !== "object") continue;
      const novelId = String(entry.novelId || "").trim();
      if (!novelId || !Object.hasOwn(novelsById, novelId)) continue;

      const views = Number(entry.views) || 0;
      if (views <= 0) continue;

      const percentage = Number(entry.percentage) || 0;
      validEntries.push({
        novelId,
        views,
        percentage,
        novel: novelsById[novelId],
      });
    }

    validEntries.sort((a, b) => {
      if (b.views !== a.views) return b.views - a.views;
      if (b.percentage !== a.percentage) return b.percentage - a.percentage;
      return a.novel.title.localeCompare(b.novel.title, "es", {
        sensitivity: "base",
      });
    });

    return validEntries.map((item, index) => ({
      ...item,
      rank: index + 1,
    }));
  }

  function formatPercentage(value) {
    const rounded = Number(value.toFixed(1));
    return `${rounded}%`;
  }

  function buildRankingCard(entry, { isTopTier }) {
    const { rank, percentage, novel } = entry;
    const article = document.createElement("article");
    article.className = "rankingCard";

    const link = document.createElement("a");
    link.className = "rankingCardLink pressable";
    link.href = novel.url || "#";

    const coverFrame = document.createElement("span");
    coverFrame.className = "coverFrame rankingCover";
    if (novel.transitionName) {
      coverFrame.style.viewTransitionName = novel.transitionName;
    }

    const rankBadge = document.createElement("span");
    rankBadge.className = "rankingRankBadge";
    if (rank <= 3) {
      rankBadge.classList.add("isTopRank", `isTop${rank}`);
      rankBadge.append(createSvgIcon("iconMedal", "rankingCrownIcon", 15));
    }
    rankBadge.append(document.createTextNode(`#${rank}`));
    rankBadge.setAttribute("aria-label", `Puesto ${rank}`);
    coverFrame.append(rankBadge);

    if (coversBaseUrl && novel.coverPath) {
      const picture = document.createElement("picture");
      const source = document.createElement("source");
      source.srcset = `${coversBaseUrl}/${novel.coverPath}.avif`;
      source.type = "image/avif";

      const img = document.createElement("img");
      img.className = "coverImage";
      img.src = `${coversBaseUrl}/${novel.coverPath}.jpg`;
      img.alt = `Portada de ${novel.title}`;
      img.width = 300;
      img.height = 429;
      img.decoding = "async";

      if (rank === 1) {
        img.setAttribute("fetchpriority", "high");
      } else if (!isTopTier || rank >= 4) {
        img.loading = "lazy";
      }

      picture.append(source, img);
      coverFrame.append(picture);
    }

    const meta = document.createElement("span");
    meta.className = "rankingCardMeta";

    const title = document.createElement("span");
    title.className = "rankingCardTitle";
    title.textContent = novel.title;
    meta.append(title);

    const byline = document.createElement("span");
    byline.className = "rankingCardByline";

    const author = document.createElement("span");
    author.className = "rankingCardAuthor textSecondary";
    author.textContent = novel.autor || "";
    byline.append(author);

    const stats = document.createElement("span");
    stats.className = "rankingCardStats";

    if (novel.finalizada) {
      const finishedBadge = document.createElement("span");
      finishedBadge.className = "rankingFinishedBadge";
      finishedBadge.textContent = "Finalizada";
      stats.append(finishedBadge);
    }

    if (novel.contenidoAdulto) {
      const adultBadge = document.createElement("span");
      adultBadge.className = "rankingAdultBadge";
      adultBadge.textContent = "+18";

      const hiddenNote = document.createElement("span");
      hiddenNote.className = "visuallyHidden";
      hiddenNote.textContent = " (Contenido adulto)";
      adultBadge.append(hiddenNote);

      stats.append(adultBadge);
    }

    const percentBadge = document.createElement("span");
    percentBadge.className = "rankingPercentBadge";
    percentBadge.textContent = formatPercentage(percentage);
    percentBadge.setAttribute(
      "aria-label",
      `${formatPercentage(percentage)} de las visitas`,
    );
    stats.append(percentBadge);

    byline.append(stats);
    meta.append(byline);

    link.append(coverFrame, meta);
    article.append(link);
    return article;
  }

  function getTotalPages(totalItems) {
    if (totalItems <= firstPageSize) return 1;
    return 1 + Math.ceil((totalItems - firstPageSize) / nextPageSize);
  }

  function getPageSlice(entries, page) {
    if (page <= 1) {
      return {
        startIndex: 0,
        items: entries.slice(0, firstPageSize),
      };
    }
    const startIndex = firstPageSize + (page - 2) * nextPageSize;
    return {
      startIndex,
      items: entries.slice(startIndex, startIndex + nextPageSize),
    };
  }

  function renderPagination(totalPages, currentPage) {
    if (!rankingPagination) return;

    if (totalPages <= 1) {
      rankingPagination.hidden = true;
      rankingPagination.replaceChildren();
      return;
    }

    rankingPagination.hidden = false;

    const prevButton = document.createElement("button");
    prevButton.type = "button";
    prevButton.className = "paginationButton paginationArrow pressable";
    prevButton.dataset.page = "prev";
    prevButton.setAttribute("aria-label", "Pestaña anterior");
    prevButton.disabled = currentPage <= 1;
    prevButton.append(createSvgIcon("iconChevronLeft", "paginationIcon", 18));

    const tabsContainer = document.createElement("div");
    tabsContainer.className = "paginationTabs";

    for (let pageNumber = 1; pageNumber <= totalPages; pageNumber += 1) {
      const tabButton = document.createElement("button");
      tabButton.type = "button";
      tabButton.className = "paginationButton paginationTab pressable";
      tabButton.dataset.page = String(pageNumber);
      tabButton.setAttribute("aria-label", `Pestaña ${pageNumber}`);
      tabButton.textContent = String(pageNumber);
      if (pageNumber === currentPage) {
        tabButton.setAttribute("aria-current", "page");
      }
      tabsContainer.append(tabButton);
    }

    const nextButton = document.createElement("button");
    nextButton.type = "button";
    nextButton.className = "paginationButton paginationArrow pressable";
    nextButton.dataset.page = "next";
    nextButton.setAttribute("aria-label", "Pestaña siguiente");
    nextButton.disabled = currentPage >= totalPages;
    nextButton.append(createSvgIcon("iconChevronRight", "paginationIcon", 18));

    rankingPagination.replaceChildren(prevButton, tabsContainer, nextButton);
  }

  function syncControlButtons() {
    for (const button of periodButtons) {
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.period === rankingState.period),
      );
    }
    for (const button of limitButtons) {
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.limit === rankingState.limit),
      );
    }
  }

  function renderRanking({ announce = false } = {}) {
    syncControlButtons();

    const periodText = periodLabels[rankingState.period] || "últimos 7 días";
    const allEntries = getPeriodEntries(rankingState.period);

    if (!rankingData || allEntries.length === 0) {
      if (rankingCountBadge) {
        rankingCountBadge.textContent = "0 obras";
        rankingCountBadge.hidden = !rankingData;
      }

      if (rankingSummary) {
        rankingSummary.textContent = rankingData
          ? `Sin visitas registradas en los ${periodText}.`
          : "Aún no se ha generado el archivo de ranking.";
      }

      if (rankingEmptyText) {
        rankingEmptyText.textContent = rankingData
          ? `Todavía no hay novelas con visitas registradas durante los ${periodText}.`
          : "Todavía no se ha generado el archivo data/ranking.json con las estadísticas de Cloudflare.";
      }

      if (rankingTopGrid) {
        rankingTopGrid.hidden = true;
        rankingTopGrid.replaceChildren();
      }
      if (rankingRestGrid) {
        rankingRestGrid.hidden = true;
        rankingRestGrid.replaceChildren();
      }
      if (rankingEmpty) {
        rankingEmpty.hidden = false;
      }
      if (rankingPagination) {
        rankingPagination.hidden = true;
        rankingPagination.replaceChildren();
      }

      if (announce && rankingStatus) {
        rankingStatus.textContent = `Sin datos disponibles para los ${periodText}.`;
      }
      return;
    }

    if (rankingEmpty) {
      rankingEmpty.hidden = true;
    }

    const scopedEntries =
      rankingState.limit === "top10" ? allEntries.slice(0, 10) : allEntries;
    const totalCount = scopedEntries.length;
    const totalPages =
      rankingState.limit === "all" ? getTotalPages(totalCount) : 1;

    if (rankingState.page > totalPages) {
      rankingState.page = totalPages;
    } else if (rankingState.page < 1) {
      rankingState.page = 1;
    }

    const { startIndex, items: pageItems } =
      rankingState.limit === "all"
        ? getPageSlice(scopedEntries, rankingState.page)
        : { startIndex: 0, items: scopedEntries };

    const topItems =
      rankingState.page === 1
        ? pageItems.filter((entry) => entry.rank <= 3)
        : [];
    const restItems =
      rankingState.page === 1
        ? pageItems.filter((entry) => entry.rank >= 4)
        : pageItems;

    if (rankingCountBadge) {
      rankingCountBadge.textContent =
        allEntries.length === 1 ? "1 obra" : `${allEntries.length} obras`;
      rankingCountBadge.hidden = false;
    }

    if (rankingSummary) {
      const rangeStart = startIndex + 1;
      const rangeEnd = startIndex + pageItems.length;
      if (rankingState.limit === "top10") {
        rankingSummary.textContent = `Mostrando Top ${totalCount} de los ${periodText}`;
      } else {
        rankingSummary.textContent = `Mostrando ${rangeStart}–${rangeEnd} de ${totalCount} novelas en los ${periodText}`;
      }
    }

    if (rankingTopGrid) {
      if (topItems.length === 0) {
        rankingTopGrid.hidden = true;
        rankingTopGrid.replaceChildren();
      } else {
        const topFragment = document.createDocumentFragment();
        for (const entry of topItems) {
          topFragment.append(buildRankingCard(entry, { isTopTier: true }));
        }
        rankingTopGrid.replaceChildren(topFragment);
        rankingTopGrid.hidden = false;
      }
    }

    if (rankingRestGrid) {
      if (restItems.length === 0) {
        rankingRestGrid.hidden = true;
        rankingRestGrid.replaceChildren();
      } else {
        const restFragment = document.createDocumentFragment();
        for (const entry of restItems) {
          restFragment.append(buildRankingCard(entry, { isTopTier: false }));
        }
        rankingRestGrid.replaceChildren(restFragment);
        rankingRestGrid.hidden = false;
      }
    }

    renderPagination(totalPages, rankingState.page);

    if (announce && rankingStatus) {
      if (rankingState.limit === "top10") {
        rankingStatus.textContent = `Mostrando Top ${totalCount} de los ${periodText}`;
      } else {
        rankingStatus.textContent = `Mostrando ${startIndex + 1} a ${startIndex + pageItems.length} de ${totalCount} novelas, pestaña ${rankingState.page} de ${totalPages}`;
      }
    }
  }

  function scrollToRankingTop() {
    const targetTop =
      rankingPage.getBoundingClientRect().top + window.scrollY - 88;
    if (window.scrollY > targetTop) {
      window.scrollTo({
        top: Math.max(0, targetTop),
        behavior: prefersReducedMotion.matches ? "auto" : "smooth",
      });
    }
  }

  for (const button of periodButtons) {
    button.addEventListener("click", () => {
      const nextPeriod = button.dataset.period;
      if (!nextPeriod || nextPeriod === rankingState.period) return;
      rankingState.period = nextPeriod;
      rankingState.page = 1;
      renderRanking({ announce: true });
    });
  }

  for (const button of limitButtons) {
    button.addEventListener("click", () => {
      const nextLimit = button.dataset.limit;
      if (!nextLimit || nextLimit === rankingState.limit) return;
      rankingState.limit = nextLimit;
      rankingState.page = 1;
      renderRanking({ announce: true });
    });
  }

  if (rankingPagination) {
    rankingPagination.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-page]");
      if (!button || button.disabled) return;

      const totalCount = getPeriodEntries(rankingState.period).length;
      const totalPages = getTotalPages(totalCount);
      const pageTarget = button.dataset.page;

      let nextPage = rankingState.page;
      if (pageTarget === "prev") {
        nextPage = Math.max(1, rankingState.page - 1);
      } else if (pageTarget === "next") {
        nextPage = Math.min(totalPages, rankingState.page + 1);
      } else {
        const parsed = Number.parseInt(pageTarget || "1", 10);
        if (Number.isFinite(parsed)) {
          nextPage = Math.min(totalPages, Math.max(1, parsed));
        }
      }

      if (nextPage === rankingState.page) return;
      rankingState.page = nextPage;
      renderRanking({ announce: true });
      scrollToRankingTop();
    });
  }

  renderUpdatedDate();
  renderRanking({ announce: false });
})();
