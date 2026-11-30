(() => {
  const novelSynopsis = document.querySelector(".novelSynopsis");
  const synopsisContent = document.getElementById("novelSynopsisContent");
  const synopsisToggle = document.getElementById("novelSynopsisToggle");
  const synopsisToggleLabel = synopsisToggle?.querySelector(
    ".novelSynopsisToggleLabel",
  );

  // Acordeón condicional para sinopsis que superen el límite de líneas definido en CSS.
  function setSynopsisExpanded(expanded) {
    if (!novelSynopsis || !synopsisToggle) return;
    novelSynopsis.classList.toggle("isExpanded", expanded);
    synopsisToggle.setAttribute("aria-expanded", String(expanded));
    if (synopsisToggleLabel) {
      synopsisToggleLabel.textContent = expanded ? "Mostrar menos" : "Leer más";
    }
  }

  function syncSynopsisOverflow() {
    if (!novelSynopsis || !synopsisContent || !synopsisToggle) return;

    const contentStyle = window.getComputedStyle(synopsisContent);
    const lineHeight = Number.parseFloat(contentStyle.lineHeight);
    if (!Number.isFinite(lineHeight) || lineHeight <= 0) {
      novelSynopsis.classList.add("isReady");
      return;
    }

    const maxLines =
      Number.parseFloat(
        window
          .getComputedStyle(novelSynopsis)
          .getPropertyValue("--synopsisMaxLines"),
      ) || 7;
    const maxCollapsedHeight = lineHeight * maxLines;
    const overflowTolerance = Math.max(4, lineHeight * 0.25);

    const needsCollapse =
      synopsisContent.scrollHeight > maxCollapsedHeight + overflowTolerance;

    novelSynopsis.classList.toggle("isCollapsible", needsCollapse);
    synopsisToggle.hidden = !needsCollapse;

    if (!needsCollapse) {
      setSynopsisExpanded(false);
    }

    novelSynopsis.classList.add("isReady");
  }

  if (novelSynopsis && synopsisContent && synopsisToggle) {
    if (!novelSynopsis.classList.contains("isReady")) {
      syncSynopsisOverflow();
    }

    synopsisToggle.addEventListener("click", () => {
      if (!novelSynopsis.classList.contains("isCollapsible")) return;
      novelSynopsis.classList.add("isAnimated");
      const isExpanded = novelSynopsis.classList.contains("isExpanded");
      setSynopsisExpanded(!isExpanded);
    });

    if ("ResizeObserver" in window) {
      let lastInlineSize = synopsisContent.clientWidth;
      const synopsisObserver = new ResizeObserver((entries) => {
        const entry = entries[0];
        const nextInlineSize = entry
          ? Math.round(
              entry.contentBoxSize?.[0]?.inlineSize ??
                entry.contentRect.width,
            )
          : synopsisContent.clientWidth;

        if (nextInlineSize === lastInlineSize) return;
        lastInlineSize = nextInlineSize;
        novelSynopsis.classList.remove("isAnimated");
        syncSynopsisOverflow();
      });
      synopsisObserver.observe(synopsisContent);
    } else {
      window.addEventListener(
        "resize",
        () => {
          novelSynopsis.classList.remove("isAnimated");
          syncSynopsisOverflow();
        },
        { passive: true },
      );
    }

    document.fonts?.ready?.then(() => {
      novelSynopsis.classList.remove("isAnimated");
      syncSynopsisOverflow();
    });
  }

  const downloadsSection = document.querySelector(".downloadsSection");
  const sortVolumesButton = document.getElementById("sortVolumesButton");
  const sortStatus = document.getElementById("sortStatus");
  const volumeGrids = Array.from(document.querySelectorAll(".volumesGrid"));

  const downloadModal = document.getElementById("downloadModal");
  const downloadModalClose = document.getElementById("downloadModalClose");
  const downloadModalTitle = document.getElementById("downloadModalTitle");
  const modalPatreonBadge = document.getElementById("modalPatreonBadge");
  const downloadModalGroup = document.getElementById("downloadModalGroup");
  const modalTranslator = document.getElementById("modalTranslator");
  const modalScan = document.getElementById("modalScan");
  const modalTypesetter = document.getElementById("modalTypesetter");
  const modalUpdated = document.getElementById("modalUpdated");
  const modalPatreonNote = document.getElementById("modalPatreonNote");
  const modalActions = document.getElementById("modalActions");
  const modalDriveLink = document.getElementById("modalDriveLink");
  const modalMediafireLink = document.getElementById("modalMediafireLink");
  const modalPatreonLink = document.getElementById("modalPatreonLink");
  const modalEmptyLinks = document.getElementById("modalEmptyLinks");

  // Reordenamiento de volúmenes conservando los nodos DOM existentes.
  function reorderContainer(container, orderedNodes) {
    const moveNode = Object.hasOwn(Element.prototype, "moveBefore")
      ? (node) => container.moveBefore(node, null)
      : (node) => container.append(node);

    for (const node of orderedNodes) {
      moveNode(node);
    }
  }

  function applySortOrder(order) {
    const direction = order === "desc" ? -1 : 1;

    for (const grid of volumeGrids) {
      const cards = Array.from(grid.children);
      cards.sort((cardA, cardB) => {
        const numA = Number.parseFloat(cardA.dataset.volumeOrder || "0");
        const numB = Number.parseFloat(cardB.dataset.volumeOrder || "0");
        return (numA - numB) * direction;
      });
      reorderContainer(grid, cards);
    }

    if (sortVolumesButton) {
      const isDesc = order === "desc";
      const labelValue = sortVolumesButton.querySelector(".sortToggleValue");
      sortVolumesButton.dataset.sortOrder = order;
      if (labelValue) {
        labelValue.textContent = isDesc ? "Descendente" : "Ascendente";
      }
      sortVolumesButton.setAttribute(
        "aria-label",
        isDesc
          ? "Orden actual: descendente. Cambiar a ascendente"
          : "Orden actual: ascendente. Cambiar a descendente",
      );
    }

    if (sortStatus) {
      sortStatus.textContent =
        order === "desc"
          ? "Volúmenes ordenados de forma descendente"
          : "Volúmenes ordenados de forma ascendente";
    }
  }

  if (sortVolumesButton && volumeGrids.length > 0) {
    sortVolumesButton.addEventListener("click", () => {
      const currentOrder =
        sortVolumesButton.dataset.sortOrder === "desc" ? "desc" : "asc";
      const nextOrder = currentOrder === "asc" ? "desc" : "asc";
      applySortOrder(nextOrder);
    });
  }

  // Detección real de soporte de transición discreta de display para animar el cierre del <dialog>.
  let supportsDisplayTransition;
  function canTransitionDisplay() {
    if (supportsDisplayTransition !== undefined)
      return supportsDisplayTransition;
    if (
      !window.CSS?.supports?.("transition-behavior", "allow-discrete") ||
      !document.body
    ) {
      supportsDisplayTransition = false;
      return false;
    }

    const probe = document.createElement("div");
    probe.style.cssText =
      "transition: display 1s allow-discrete !important; display: block;";
    document.body.append(probe);
    window.getComputedStyle(probe).display;
    probe.style.display = "none";
    supportsDisplayTransition =
      window.getComputedStyle(probe).display === "block";
    probe.remove();
    return supportsDisplayTransition;
  }

  function supportsTopLayerExit() {
    return Boolean(
      window.CSS?.supports?.("overlay", "auto") && canTransitionDisplay(),
    );
  }

  async function closeDownloadModal() {
    if (!downloadModal || !downloadModal.open) return;

    if (!supportsTopLayerExit()) {
      if (downloadModal.hasAttribute("data-closing")) return;
      downloadModal.setAttribute("data-closing", "");

      const animations = downloadModal.getAnimations({ subtree: true });
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((animation) => animation.finished)),
          new Promise((resolve) => window.setTimeout(resolve, 400)),
        ]);
      }

      if (!downloadModal.hasAttribute("data-closing")) return;
      downloadModal.removeAttribute("data-closing");
    }

    if (downloadModal.open) {
      downloadModal.close();
    }
  }

  function configureDownloadLink(linkElement, url) {
    if (!linkElement) return false;
    const cleanUrl = (url || "").trim();
    if (cleanUrl) {
      linkElement.setAttribute("href", cleanUrl);
      linkElement.hidden = false;
      return true;
    }
    linkElement.setAttribute("href", "#");
    linkElement.hidden = true;
    return false;
  }

  function openDownloadModal(trigger) {
    if (!downloadModal || !trigger) return;

    downloadModal.removeAttribute("data-closing");

    const patreonUrl = (trigger.dataset.patreon || "").trim();
    const isPatreon = Boolean(patreonUrl);

    if (downloadModalTitle) {
      const volumeBase = trigger.dataset.volumeBase || "";
      const volumeVariant = trigger.dataset.volumeVariant || "";
      const titleText =
        volumeBase && volumeVariant
          ? volumeBase
          : trigger.dataset.volumeLabel || volumeBase || "Volumen";
      const titleNodes = [document.createTextNode(titleText)];

      if (volumeBase && volumeVariant) {
        const variantBadge = document.createElement("span");
        variantBadge.className = "volumeVariantBadge modalVariantBadge";
        variantBadge.textContent = volumeVariant;
        titleNodes.push(document.createTextNode(" "), variantBadge);
      }

      if (modalPatreonBadge) {
        modalPatreonBadge.hidden = !isPatreon;
        if (isPatreon) {
          titleNodes.push(document.createTextNode(" "), modalPatreonBadge);
        }
      }

      downloadModalTitle.replaceChildren(...titleNodes);
    }
    if (downloadModalGroup) {
      downloadModalGroup.textContent = trigger.dataset.groupName || "";
    }
    if (modalTranslator) {
      modalTranslator.textContent =
        trigger.dataset.translator || "No especificado";
    }
    if (modalScan) {
      modalScan.textContent = trigger.dataset.scan || "No especificado";
    }
    if (modalTypesetter) {
      modalTypesetter.textContent =
        trigger.dataset.typesetter || "No especificado";
    }
    if (modalUpdated) {
      const isoDate = trigger.dataset.updated || "";
      const updatedLabel = trigger.dataset.updatedLabel || "Por anunciar";
      if (isoDate) {
        modalUpdated.setAttribute("datetime", isoDate);
      } else {
        modalUpdated.removeAttribute("datetime");
      }
      modalUpdated.textContent = updatedLabel;
    }

    const hasPatreon = configureDownloadLink(
      modalPatreonLink,
      isPatreon ? patreonUrl : "",
    );
    const hasDrive = configureDownloadLink(
      modalDriveLink,
      isPatreon ? "" : trigger.dataset.drive,
    );
    const hasMediafire = configureDownloadLink(
      modalMediafireLink,
      isPatreon ? "" : trigger.dataset.mediafire,
    );
    const hasAnyLink = hasPatreon || hasDrive || hasMediafire;

    if (modalPatreonNote) {
      modalPatreonNote.hidden = !hasPatreon;
    }
    if (modalActions) {
      modalActions.hidden = !hasAnyLink;
    }
    if (modalEmptyLinks) {
      modalEmptyLinks.hidden = hasAnyLink;
    }

    if (!downloadModal.open) {
      downloadModal.showModal();
    }
  }

  if (downloadsSection && downloadModal) {
    downloadsSection.addEventListener("click", (event) => {
      const trigger = event.target.closest(".volumeTrigger:not([disabled])");
      if (!trigger) return;
      openDownloadModal(trigger);
    });

    if (downloadModalClose) {
      downloadModalClose.addEventListener("click", () => {
        closeDownloadModal();
      });
    }

    downloadModal.addEventListener("cancel", (event) => {
      if (!supportsTopLayerExit()) {
        event.preventDefault();
        closeDownloadModal();
      }
    });

    downloadModal.addEventListener("close", () => {
      downloadModal.removeAttribute("data-closing");
      downloadModal.returnValue = "";
    });

    // Respaldo de cierre al pulsar fuera cuando el navegador no soporta closedby="any" (p. ej. Safari).
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      const isOutsideDialog = (event) => {
        const rect = downloadModal.getBoundingClientRect();
        return (
          event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom
        );
      };

      let pressedOutside = false;
      downloadModal.addEventListener("pointerdown", (event) => {
        pressedOutside = isOutsideDialog(event);
      });
      downloadModal.addEventListener("pointerup", (event) => {
        if (pressedOutside && isOutsideDialog(event)) {
          closeDownloadModal();
        }
        pressedOutside = false;
      });
    }
  }

  // Carrusel de series relacionadas / mismo universo.
  function initRelatedCarousel() {
    const track = document.getElementById("relatedTrack");
    const controls = document.getElementById("relatedControls");
    const prevButton = document.getElementById("relatedPrevButton");
    const nextButton = document.getElementById("relatedNextButton");
    const markersNav = document.getElementById("relatedMarkers");
    const statusNode = document.getElementById("relatedStatus");
    if (!track || !controls || !prevButton || !nextButton) return;

    const cards = Array.from(track.querySelectorAll(".relatedCard"));
    if (cards.length === 0) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let stepOffsets = [0];
    let visibleCount = cards.length;
    let currentMarkerIndex = 0;
    let lastSettledIndex = 0;
    let pendingTargetIndex = null;
    let scrollOriginLeft = null;
    let hasUserInteracted = false;
    let rafId = 0;
    let scrollFallbackTimer = 0;

    function computeLayout() {
      const trackStyle = window.getComputedStyle(track);
      const parsedVisible = Number.parseInt(
        trackStyle.getPropertyValue("--visibleCards"),
        10,
      );
      visibleCount =
        Number.isFinite(parsedVisible) && parsedVisible > 0
          ? Math.min(parsedVisible, cards.length)
          : cards.length;

      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      if (maxScroll <= 2) {
        stepOffsets = [0];
        return false;
      }

      const paddingStart = Number.parseFloat(trackStyle.paddingInlineStart) || 0;
      const trackRectLeft = track.getBoundingClientRect().left;
      const offsets = [];

      for (const card of cards) {
        const rawOffset =
          card.getBoundingClientRect().left -
          trackRectLeft +
          track.scrollLeft -
          paddingStart;
        const clamped = Math.max(0, Math.min(maxScroll, Math.round(rawOffset)));
        if (
          offsets.length === 0 ||
          clamped - offsets[offsets.length - 1] > 2
        ) {
          offsets.push(clamped);
        }
      }

      stepOffsets = offsets.length > 0 ? offsets : [0];
      return stepOffsets.length > 1;
    }

    function getNearestStepIndex(scrollLeft = track.scrollLeft) {
      let nearestIndex = 0;
      let nearestDistance = Infinity;
      for (let i = 0; i < stepOffsets.length; i++) {
        const distance = Math.abs(stepOffsets[i] - scrollLeft);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearestIndex = i;
        }
      }
      return nearestIndex;
    }

    function setActiveMarker(index) {
      currentMarkerIndex = index;
      if (!markersNav) return;
      const markerButtons = markersNav.querySelectorAll(".relatedMarkerButton");
      markerButtons.forEach((button, idx) => {
        if (idx === index) {
          button.setAttribute("aria-current", "true");
        } else {
          button.removeAttribute("aria-current");
        }
      });
    }

    function updateNavigationButtons(index) {
      const atStart = index <= 0;
      const atEnd = index >= stepOffsets.length - 1;
      const focusedElement = document.activeElement;

      prevButton.disabled = atStart;
      nextButton.disabled = atEnd;

      if (focusedElement === prevButton && prevButton.disabled && !nextButton.disabled) {
        nextButton.focus({ preventScroll: true });
      } else if (
        focusedElement === nextButton &&
        nextButton.disabled &&
        !prevButton.disabled
      ) {
        prevButton.focus({ preventScroll: true });
      }
    }

    function announcePosition(index) {
      if (!statusNode || !hasUserInteracted || index === lastSettledIndex) return;
      const firstVisible = Math.min(cards.length, index + 1);
      const lastVisible = Math.min(cards.length, index + visibleCount);
      statusNode.textContent =
        firstVisible === lastVisible
          ? `Obra ${firstVisible} de ${cards.length}`
          : `Mostrando obras ${firstVisible} a ${lastVisible} de ${cards.length}`;
    }

    function scrollToStep(targetIndex) {
      const clampedIndex = Math.max(
        0,
        Math.min(stepOffsets.length - 1, targetIndex),
      );
      hasUserInteracted = true;
      pendingTargetIndex = clampedIndex;
      scrollOriginLeft = track.scrollLeft;

      if (clampedIndex !== currentMarkerIndex) {
        setActiveMarker(clampedIndex);
      }

      track.scrollTo({
        left: stepOffsets[clampedIndex],
        behavior: motionQuery.matches ? "auto" : "smooth",
      });

      if (
        motionQuery.matches ||
        Math.abs(track.scrollLeft - stepOffsets[clampedIndex]) <= 1
      ) {
        handleScrollSettled();
      }
    }

    function rebuildMarkers() {
      if (!markersNav) return;
      if (stepOffsets.length <= 1) {
        markersNav.replaceChildren();
        markersNav.hidden = true;
        return;
      }

      const existingCount = markersNav.children.length;
      if (existingCount === stepOffsets.length) {
        markersNav.hidden = false;
        return;
      }

      const fragment = document.createDocumentFragment();
      for (let i = 0; i < stepOffsets.length; i++) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "relatedMarkerButton pressable";
        button.dataset.stepIndex = String(i);
        const startItem = i + 1;
        const endItem = Math.min(cards.length, i + visibleCount);
        button.setAttribute(
          "aria-label",
          startItem === endItem
            ? `Ir a la obra ${startItem}`
            : `Mostrar desde la obra ${startItem} hasta la ${endItem}`,
        );

        const dot = document.createElement("span");
        dot.className = "relatedMarkerDot";
        dot.setAttribute("aria-hidden", "true");
        button.append(dot);
        fragment.append(button);
      }

      markersNav.replaceChildren(fragment);
      markersNav.hidden = false;
    }

    function syncCarouselLayout({ preserveSilent = true } = {}) {
      const isScrollable = computeLayout();
      controls.hidden = !isScrollable;

      if (!isScrollable) {
        if (markersNav) {
          markersNav.replaceChildren();
          markersNav.hidden = true;
        }
        prevButton.disabled = true;
        nextButton.disabled = true;
        lastSettledIndex = 0;
        currentMarkerIndex = 0;
        pendingTargetIndex = null;
        return;
      }

      rebuildMarkers();
      const index = getNearestStepIndex();
      setActiveMarker(index);
      updateNavigationButtons(index);
      if (preserveSilent) {
        lastSettledIndex = index;
      }
    }

    function handleScrollSettled() {
      if (pendingTargetIndex !== null && scrollOriginLeft !== null) {
        const targetOffset = stepOffsets[pendingTargetIndex];
        if (
          Math.abs(track.scrollLeft - scrollOriginLeft) <= 1 &&
          Math.abs(targetOffset - scrollOriginLeft) > 2
        ) {
          return;
        }
      }

      const settledIndex = getNearestStepIndex();
      pendingTargetIndex = null;
      scrollOriginLeft = null;

      if (settledIndex !== currentMarkerIndex) {
        setActiveMarker(settledIndex);
      }
      updateNavigationButtons(settledIndex);
      announcePosition(settledIndex);
      lastSettledIndex = settledIndex;
    }

    prevButton.addEventListener("click", () => {
      const baseIndex =
        pendingTargetIndex !== null ? pendingTargetIndex : getNearestStepIndex();
      scrollToStep(baseIndex - 1);
    });

    nextButton.addEventListener("click", () => {
      const baseIndex =
        pendingTargetIndex !== null ? pendingTargetIndex : getNearestStepIndex();
      scrollToStep(baseIndex + 1);
    });

    if (markersNav) {
      markersNav.addEventListener("click", (event) => {
        const marker = event.target.closest(".relatedMarkerButton");
        if (!marker) return;
        const targetIndex = Number.parseInt(marker.dataset.stepIndex || "0", 10);
        if (Number.isFinite(targetIndex)) {
          scrollToStep(targetIndex);
        }
      });
    }

    track.addEventListener(
      "pointerdown",
      () => {
        hasUserInteracted = true;
        pendingTargetIndex = null;
        scrollOriginLeft = null;
      },
      { passive: true },
    );

    track.addEventListener("keydown", () => {
      hasUserInteracted = true;
    });

    const supportsScrollEnd = "onscrollend" in window;

    track.addEventListener(
      "scroll",
      () => {
        if (pendingTargetIndex === null && !rafId) {
          rafId = window.requestAnimationFrame(() => {
            rafId = 0;
            const liveIndex = getNearestStepIndex();
            if (liveIndex !== currentMarkerIndex) {
              setActiveMarker(liveIndex);
            }
          });
        }

        if (!supportsScrollEnd) {
          window.clearTimeout(scrollFallbackTimer);
          scrollFallbackTimer = window.setTimeout(handleScrollSettled, 120);
        }
      },
      { passive: true },
    );

    if (supportsScrollEnd) {
      track.addEventListener("scrollend", handleScrollSettled, {
        passive: true,
      });
    }

    if ("ResizeObserver" in window) {
      let lastInlineSize = track.clientWidth;
      const trackObserver = new ResizeObserver((entries) => {
        const entry = entries[0];
        const nextInlineSize = entry
          ? Math.round(
              entry.contentBoxSize?.[0]?.inlineSize ?? entry.contentRect.width,
            )
          : track.clientWidth;
        if (nextInlineSize === lastInlineSize) return;
        lastInlineSize = nextInlineSize;
        syncCarouselLayout({ preserveSilent: true });
      });
      trackObserver.observe(track);
    } else {
      window.addEventListener(
        "resize",
        () => syncCarouselLayout({ preserveSilent: true }),
        { passive: true },
      );
    }

    syncCarouselLayout({ preserveSilent: true });
  }

  initRelatedCarousel();
})();
