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
})();
