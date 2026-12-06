(() => {
  const catalogPage = document.querySelector(".catalogPage");
  if (!catalogPage) return;

  const jsonUrl = catalogPage.dataset.jsonUrl || "";
  const defaultCoversBase = (catalogPage.dataset.coversBase || "").replace(
    /\/+$/,
    "",
  );
  const spriteUrl = catalogPage.dataset.spriteUrl || "/img/svg/novelas.svg";
  const pageSize = Math.max(
    1,
    Number.parseInt(catalogPage.dataset.pageSize || "20", 10) || 20,
  );

  const searchInput = document.getElementById("catalogSearchInput");
  const searchClear = document.getElementById("catalogSearchClear");
  const filterToggleButton = document.getElementById("filterToggleButton");
  const filterPanel = document.getElementById("filterPanel");
  const filterActiveCount = document.getElementById("filterActiveCount");
  const filterResetButton = document.getElementById("filterResetButton");
  const sortSelect = document.getElementById("sortSelect");
  const activeFiltersBar = document.getElementById("activeFiltersBar");
  const catalogCountBadge = document.getElementById("catalogCountBadge");
  const catalogSummary = document.getElementById("catalogSummary");
  const catalogStatus = document.getElementById("catalogStatus");
  const catalogGrid = document.getElementById("catalogGrid");
  const catalogEmpty = document.getElementById("catalogEmpty");
  const catalogEmptyReset = document.getElementById("catalogEmptyReset");
  const catalogPagination = document.getElementById("catalogPagination");

  const filterCheckboxes = filterPanel
    ? Array.from(filterPanel.querySelectorAll(".filterCheckbox"))
    : [];

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  );
  const titleCollator = new Intl.Collator("es", {
    sensitivity: "base",
    numeric: true,
  });

  const searchDebounceMs = 240;
  let searchTimerId = 0;
  let catalogDataPromise = null;
  let catalogLoaded = false;
  let coversBaseUrl = defaultCoversBase;
  let catalogItems = [];

  const catalogState = {
    query: "",
    demographics: new Set(),
    genres: new Set(),
    onlyFinished: false,
    onlyAdult: false,
    availability: "",
    sort: sortSelect ? sortSelect.value || "titleAsc" : "titleAsc",
    page: 1,
  };

  function normalizeSearchText(value) {
    return String(value || "")
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase()
      .trim();
  }

  function prepareCatalogItems(rawItems) {
    return rawItems.map((item) => {
      const generos = Array.isArray(item.generos) ? item.generos : [];
      const searchParts = [
        normalizeSearchText(item.title),
        normalizeSearchText(item.nombreJapones),
        normalizeSearchText(item.nombreCoreano),
        normalizeSearchText(item.nombreChino),
        normalizeSearchText(item.nombreIngles),
      ].filter(Boolean);

      return {
        id: item.id || "",
        transitionName: item.transitionName || "",
        title: item.title || "",
        autor: item.autor || "",
        demografia: item.demografia || "",
        generos,
        genreSet: new Set(generos),
        finalizada: Boolean(item.finalizada),
        contenidoAdulto: Boolean(item.contenidoAdulto),
        tienePatreon: Boolean(item.tienePatreon),
        tieneDescargaLibre: Boolean(item.tieneDescargaLibre),
        coverPath: item.coverPath || "",
        url: item.url || "#",
        totalVolumenes: Number(item.totalVolumenes) || 0,
        fechaReciente: item.fechaReciente || "",
        searchIndex: searchParts.join(" "),
      };
    });
  }

  function loadCatalogData() {
    if (catalogDataPromise) return catalogDataPromise;
    if (!jsonUrl) return Promise.resolve([]);

    catalogDataPromise = fetch(jsonUrl, { credentials: "same-origin" })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        return response.json();
      })
      .then((payload) => {
        if (payload && typeof payload.coversBaseURL === "string") {
          coversBaseUrl = payload.coversBaseURL.replace(/\/+$/, "");
        }
        const rawItems = Array.isArray(payload?.items) ? payload.items : [];
        catalogItems = prepareCatalogItems(rawItems);
        catalogLoaded = true;
        return catalogItems;
      })
      .catch(() => {
        catalogDataPromise = null;
        return [];
      });

    return catalogDataPromise;
  }

  function isPopoverOpen(element) {
    if (!element) return false;
    try {
      return (
        element.matches(":popover-open") ||
        element.classList.contains(":popover-open")
      );
    } catch {
      return element.classList.contains(":popover-open");
    }
  }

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

  function createCardBadge(className, text, hiddenNoteText = "") {
    const badge = document.createElement("span");
    badge.className = className;
    badge.textContent = text;
    if (hiddenNoteText) {
      const hiddenNote = document.createElement("span");
      hiddenNote.className = "visuallyHidden";
      hiddenNote.textContent = hiddenNoteText;
      badge.append(hiddenNote);
    }
    return badge;
  }

  function buildCatalogCard(item, indexOnPage) {
    const article = document.createElement("article");
    article.className = "catalogCard";

    const link = document.createElement("a");
    link.className = "catalogCardLink pressable";
    link.href = item.url;

    const coverFrame = document.createElement("span");
    coverFrame.className = "coverFrame catalogCover";
    if (item.transitionName) {
      coverFrame.style.viewTransitionName = item.transitionName;
    }

    if (coversBaseUrl && item.coverPath) {
      const picture = document.createElement("picture");
      const source = document.createElement("source");
      source.srcset = `${coversBaseUrl}/${item.coverPath}.avif`;
      source.type = "image/avif";

      const img = document.createElement("img");
      img.className = "coverImage";
      img.src = `${coversBaseUrl}/${item.coverPath}.jpg`;
      img.alt = `Portada de ${item.title}`;
      img.width = 300;
      img.height = 429;
      img.decoding = "async";

      if (indexOnPage < 2) {
        img.setAttribute("fetchpriority", "high");
      } else if (indexOnPage >= 4) {
        img.loading = "lazy";
      }

      picture.append(source, img);
      coverFrame.append(picture);
    }

    const meta = document.createElement("span");
    meta.className = "catalogCardMeta";

    const title = document.createElement("span");
    title.className = "catalogCardTitle";
    title.textContent = item.title;
    meta.append(title);

    if (item.autor || item.finalizada || item.contenidoAdulto) {
      const byline = document.createElement("span");
      byline.className = "catalogCardByline";

      if (item.autor) {
        const author = document.createElement("span");
        author.className = "catalogCardAuthor textSecondary";
        author.textContent = item.autor;
        byline.append(author);
      }

      if (item.finalizada || item.contenidoAdulto) {
        const badges = document.createElement("span");
        badges.className = "catalogCardBadges";
        if (item.finalizada) {
          badges.append(createCardBadge("catalogFinishedBadge", "Finalizada"));
        }
        if (item.contenidoAdulto) {
          badges.append(
            createCardBadge(
              "catalogAdultBadge",
              "+18",
              " (Contenido adulto)",
            ),
          );
        }
        byline.append(badges);
      }

      meta.append(byline);
    }

    link.append(coverFrame, meta);
    article.append(link);
    return article;
  }

  function sortItems(items, sortMode) {
    const sorted = items.slice();

    if (sortMode === "titleDesc") {
      sorted.sort((a, b) => titleCollator.compare(b.title, a.title));
      return sorted;
    }

    if (sortMode === "recentDesc") {
      sorted.sort((a, b) => {
        if (a.fechaReciente !== b.fechaReciente) {
          if (!a.fechaReciente) return 1;
          if (!b.fechaReciente) return -1;
          return b.fechaReciente.localeCompare(a.fechaReciente);
        }
        return titleCollator.compare(a.title, b.title);
      });
      return sorted;
    }

    if (sortMode === "volumesDesc") {
      sorted.sort((a, b) => {
        if (b.totalVolumenes !== a.totalVolumenes) {
          return b.totalVolumenes - a.totalVolumenes;
        }
        return titleCollator.compare(a.title, b.title);
      });
      return sorted;
    }

    sorted.sort((a, b) => titleCollator.compare(a.title, b.title));
    return sorted;
  }

  function getFilteredItems() {
    const terms = normalizeSearchText(catalogState.query)
      .split(/\s+/)
      .filter(Boolean);

    const filtered = catalogItems.filter((item) => {
      if (terms.length > 0) {
        for (const term of terms) {
          if (!item.searchIndex.includes(term)) return false;
        }
      }

      if (
        catalogState.demographics.size > 0 &&
        !catalogState.demographics.has(item.demografia)
      ) {
        return false;
      }

      if (catalogState.genres.size > 0) {
        for (const genre of catalogState.genres) {
          if (!item.genreSet.has(genre)) return false;
        }
      }

      if (catalogState.onlyFinished && !item.finalizada) {
        return false;
      }

      if (catalogState.onlyAdult && !item.contenidoAdulto) {
        return false;
      }

      if (catalogState.availability === "patreon" && !item.tienePatreon) {
        return false;
      }

      if (
        catalogState.availability === "descargaLibre" &&
        !item.tieneDescargaLibre
      ) {
        return false;
      }

      return true;
    });

    return sortItems(filtered, catalogState.sort);
  }

  function renderPagination(totalPages, currentPage) {
    if (!catalogPagination) return;

    if (totalPages <= 1) {
      catalogPagination.hidden = true;
      catalogPagination.replaceChildren();
      return;
    }

    catalogPagination.hidden = false;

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

    catalogPagination.replaceChildren(prevButton, tabsContainer, nextButton);
  }

  function renderActiveFiltersBar() {
    if (!activeFiltersBar) return;

    const tags = [];

    if (catalogState.onlyFinished) {
      tags.push({ type: "finalizada", value: "Solo finalizadas" });
    }
    if (catalogState.onlyAdult) {
      tags.push({ type: "contenidoAdulto", value: "Solo +18" });
    }
    if (catalogState.availability === "descargaLibre") {
      tags.push({ type: "disponibilidad", value: "Descarga libre" });
    } else if (catalogState.availability === "patreon") {
      tags.push({ type: "disponibilidad", value: "Patreon" });
    }
    for (const demo of catalogState.demographics) {
      tags.push({ type: "demografia", value: demo });
    }
    for (const genre of catalogState.genres) {
      tags.push({ type: "genero", value: genre });
    }

    if (tags.length === 0) {
      activeFiltersBar.hidden = true;
      activeFiltersBar.replaceChildren();
      return;
    }

    const nodes = tags.map(({ type, value }) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "activeFilterTag pressable";
      button.dataset.filterType = type;
      button.dataset.filterValue = value;
      button.setAttribute("aria-label", `Quitar filtro ${value}`);

      const text = document.createElement("span");
      text.textContent = value;

      button.append(
        text,
        createSvgIcon("iconClear", "activeFilterRemoveIcon", 14),
      );
      return button;
    });

    activeFiltersBar.replaceChildren(...nodes);
    activeFiltersBar.hidden = false;
  }

  function syncFilterUi() {
    const activeCount =
      catalogState.demographics.size +
      catalogState.genres.size +
      (catalogState.onlyFinished ? 1 : 0) +
      (catalogState.onlyAdult ? 1 : 0) +
      (catalogState.availability ? 1 : 0);

    if (filterToggleButton) {
      filterToggleButton.classList.toggle("hasActiveFilters", activeCount > 0);
    }
    if (filterActiveCount) {
      filterActiveCount.textContent = String(activeCount);
      filterActiveCount.hidden = activeCount === 0;
    }
    if (filterResetButton) {
      filterResetButton.hidden = activeCount === 0;
    }

    renderActiveFiltersBar();
  }

  function renderCatalog({ announce = false } = {}) {
    const results = getFilteredItems();
    const totalResults = results.length;
    const totalPages = Math.max(1, Math.ceil(totalResults / pageSize));

    if (catalogState.page > totalPages) {
      catalogState.page = totalPages;
    } else if (catalogState.page < 1) {
      catalogState.page = 1;
    }

    const startIndex = (catalogState.page - 1) * pageSize;
    const endIndex = Math.min(startIndex + pageSize, totalResults);
    const pageItems = results.slice(startIndex, endIndex);

    if (catalogCountBadge) {
      catalogCountBadge.textContent =
        totalResults === 1 ? "1 obra" : `${totalResults} obras`;
    }

    if (catalogSummary) {
      if (totalResults === 0) {
        catalogSummary.textContent =
          "Sin coincidencias con los criterios actuales.";
      } else {
        catalogSummary.textContent = `Mostrando ${startIndex + 1}–${endIndex} de ${totalResults} novelas`;
      }
    }

    if (catalogGrid) {
      if (pageItems.length === 0) {
        catalogGrid.hidden = true;
        catalogGrid.replaceChildren();
      } else {
        const fragment = document.createDocumentFragment();
        pageItems.forEach((item, index) => {
          fragment.append(buildCatalogCard(item, index));
        });
        catalogGrid.replaceChildren(fragment);
        catalogGrid.hidden = false;
      }
    }

    if (catalogEmpty) {
      catalogEmpty.hidden = totalResults > 0;
    }

    renderPagination(totalPages, catalogState.page);

    if (announce && catalogStatus) {
      catalogStatus.textContent =
        totalResults === 0
          ? "No se encontraron novelas"
          : `Mostrando ${startIndex + 1} a ${endIndex} de ${totalResults} novelas, pestaña ${catalogState.page} de ${totalPages}`;
    }
  }

  async function updateCatalog({ resetPage = false, announce = false } = {}) {
    if (resetPage) {
      catalogState.page = 1;
    }
    await loadCatalogData();
    if (!catalogLoaded) return;
    renderCatalog({ announce });
  }

  function syncCheckboxesFromState() {
    for (const checkbox of filterCheckboxes) {
      if (checkbox.name === "demografia") {
        checkbox.checked = catalogState.demographics.has(checkbox.value);
      } else if (checkbox.name === "genero") {
        checkbox.checked = catalogState.genres.has(checkbox.value);
      } else if (checkbox.name === "finalizada") {
        checkbox.checked = catalogState.onlyFinished;
      } else if (checkbox.name === "contenidoAdulto") {
        checkbox.checked = catalogState.onlyAdult;
      } else if (checkbox.name === "disponibilidad") {
        checkbox.checked = catalogState.availability === checkbox.value;
      }
    }
  }

  function clearFilters({ clearSearch = false } = {}) {
    catalogState.demographics.clear();
    catalogState.genres.clear();
    catalogState.onlyFinished = false;
    catalogState.onlyAdult = false;
    catalogState.availability = "";
    syncCheckboxesFromState();
    syncFilterUi();

    if (clearSearch && searchInput) {
      window.clearTimeout(searchTimerId);
      searchInput.value = "";
      catalogState.query = "";
      if (searchClear) {
        searchClear.hidden = true;
      }
    }
  }

  function scrollToCatalogTop() {
    const targetTop =
      catalogPage.getBoundingClientRect().top + window.scrollY - 88;
    if (window.scrollY > targetTop) {
      window.scrollTo({
        top: Math.max(0, targetTop),
        behavior: prefersReducedMotion.matches ? "auto" : "smooth",
      });
    }
  }

  // Precarga inmediata del JSON para que las interacciones respondan sin latencia de red.
  void loadCatalogData();

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      const value = searchInput.value;
      if (searchClear) {
        searchClear.hidden = value.length === 0;
      }

      window.clearTimeout(searchTimerId);
      searchTimerId = window.setTimeout(() => {
        catalogState.query = value;
        void updateCatalog({ resetPage: true, announce: true });
      }, searchDebounceMs);
    });

    searchInput.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        window.clearTimeout(searchTimerId);
        catalogState.query = searchInput.value;
        void updateCatalog({ resetPage: true, announce: true });
      }
    });
  }

  if (searchClear && searchInput) {
    searchClear.addEventListener("click", () => {
      window.clearTimeout(searchTimerId);
      searchInput.value = "";
      searchClear.hidden = true;
      catalogState.query = "";
      void updateCatalog({ resetPage: true, announce: true });
      searchInput.focus({ preventScroll: true });
    });
  }

  if (filterPanel && filterToggleButton) {
    filterPanel.addEventListener("toggle", (event) => {
      const isOpen = event.newState
        ? event.newState === "open"
        : isPopoverOpen(filterPanel);
      filterToggleButton.setAttribute("aria-expanded", String(isOpen));
    });

    filterPanel.addEventListener("change", (event) => {
      const checkbox = event.target.closest(".filterCheckbox");
      if (!checkbox) return;

      if (checkbox.name === "demografia") {
        if (checkbox.checked) {
          catalogState.demographics.add(checkbox.value);
        } else {
          catalogState.demographics.delete(checkbox.value);
        }
      } else if (checkbox.name === "genero") {
        if (checkbox.checked) {
          catalogState.genres.add(checkbox.value);
        } else {
          catalogState.genres.delete(checkbox.value);
        }
      } else if (checkbox.name === "finalizada") {
        catalogState.onlyFinished = checkbox.checked;
      } else if (checkbox.name === "contenidoAdulto") {
        catalogState.onlyAdult = checkbox.checked;
      } else if (checkbox.name === "disponibilidad") {
        if (checkbox.checked) {
          catalogState.availability = checkbox.value;
          for (const other of filterCheckboxes) {
            if (other.name === "disponibilidad" && other !== checkbox) {
              other.checked = false;
            }
          }
        } else if (catalogState.availability === checkbox.value) {
          catalogState.availability = "";
        }
      }

      syncFilterUi();
      void updateCatalog({ resetPage: true, announce: true });
    });
  }

  if (filterResetButton) {
    filterResetButton.addEventListener("click", () => {
      clearFilters({ clearSearch: false });
      void updateCatalog({ resetPage: true, announce: true });
    });
  }

  if (activeFiltersBar) {
    activeFiltersBar.addEventListener("click", (event) => {
      const tag = event.target.closest(".activeFilterTag");
      if (!tag) return;

      const { filterType, filterValue } = tag.dataset;
      if (filterType === "demografia") {
        catalogState.demographics.delete(filterValue);
      } else if (filterType === "genero") {
        catalogState.genres.delete(filterValue);
      } else if (filterType === "finalizada") {
        catalogState.onlyFinished = false;
      } else if (filterType === "contenidoAdulto") {
        catalogState.onlyAdult = false;
      } else if (filterType === "disponibilidad") {
        catalogState.availability = "";
      }

      syncCheckboxesFromState();
      syncFilterUi();
      void updateCatalog({ resetPage: true, announce: true });
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener("change", () => {
      catalogState.sort = sortSelect.value || "titleAsc";
      void updateCatalog({ resetPage: true, announce: true });
    });
  }

  if (catalogEmptyReset) {
    catalogEmptyReset.addEventListener("click", () => {
      clearFilters({ clearSearch: true });
      void updateCatalog({ resetPage: true, announce: true });
      if (searchInput) {
        searchInput.focus({ preventScroll: true });
      }
    });
  }

  if (catalogPagination) {
    catalogPagination.addEventListener("click", async (event) => {
      const button = event.target.closest("button[data-page]");
      if (!button || button.disabled) return;

      const pageTarget = button.dataset.page;
      await loadCatalogData();
      if (!catalogLoaded) return;

      const totalPages = Math.max(
        1,
        Math.ceil(getFilteredItems().length / pageSize),
      );

      let nextPage = catalogState.page;
      if (pageTarget === "prev") {
        nextPage = Math.max(1, catalogState.page - 1);
      } else if (pageTarget === "next") {
        nextPage = Math.min(totalPages, catalogState.page + 1);
      } else {
        const parsed = Number.parseInt(pageTarget || "1", 10);
        if (Number.isFinite(parsed)) {
          nextPage = Math.min(totalPages, Math.max(1, parsed));
        }
      }

      if (nextPage === catalogState.page) return;
      catalogState.page = nextPage;
      renderCatalog({ announce: true });
      scrollToCatalogTop();
    });
  }
})();
