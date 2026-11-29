(() => {
  const downloadsSection = document.querySelector(".downloadsSection");
  const sortVolumesButton = document.getElementById("sortVolumesButton");
  const sortStatus = document.getElementById("sortStatus");
  const volumeGrids = Array.from(document.querySelectorAll(".volumesGrid"));

  const downloadModal = document.getElementById("downloadModal");
  const downloadModalClose = document.getElementById("downloadModalClose");
  const downloadModalTitle = document.getElementById("downloadModalTitle");
  const downloadModalGroup = document.getElementById("downloadModalGroup");
  const modalTranslator = document.getElementById("modalTranslator");
  const modalScan = document.getElementById("modalScan");
  const modalTypesetter = document.getElementById("modalTypesetter");
  const modalUpdated = document.getElementById("modalUpdated");
  const modalActions = document.getElementById("modalActions");
  const modalDriveLink = document.getElementById("modalDriveLink");
  const modalMediafireLink = document.getElementById("modalMediafireLink");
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

    if (downloadModalTitle) {
      const volumeBase = trigger.dataset.volumeBase || "";
      const volumeVariant = trigger.dataset.volumeVariant || "";

      if (volumeBase && volumeVariant) {
        const variantBadge = document.createElement("span");
        variantBadge.className = "volumeVariantBadge modalVariantBadge";
        variantBadge.textContent = volumeVariant;
        downloadModalTitle.replaceChildren(
          document.createTextNode(`${volumeBase} `),
          variantBadge,
        );
      } else {
        downloadModalTitle.textContent =
          trigger.dataset.volumeLabel || volumeBase || "Volumen";
      }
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

    const hasDrive = configureDownloadLink(
      modalDriveLink,
      trigger.dataset.drive,
    );
    const hasMediafire = configureDownloadLink(
      modalMediafireLink,
      trigger.dataset.mediafire,
    );
    const hasAnyLink = hasDrive || hasMediafire;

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
