(() => {
  const kofiOrigin = "https://ko-fi.com";
  const kofiModal = document.getElementById("kofiModal");
  const kofiModalClose = document.getElementById("kofiModalClose");
  const kofiFrameWrap = document.getElementById("kofiFrameWrap");
  const kofiFrameStatus = document.getElementById("kofiFrameStatus");
  const fallbackTrigger = document.getElementById("kofiModalTrigger");

  if (!kofiModal || !kofiFrameWrap || !fallbackTrigger) return;

  const embedUrl = (fallbackTrigger.dataset.kofiEmbedUrl || "").trim();
  if (!embedUrl.startsWith(`${kofiOrigin}/`)) return;

  let hasPreconnectedKofi = false;
  let kofiIframe = null;
  let supportsDisplayTransition;

  function injectKofiPreconnect() {
    if (hasPreconnectedKofi || !document.head) return;
    hasPreconnectedKofi = true;

    const preconnectLink = document.createElement("link");
    preconnectLink.rel = "preconnect";
    preconnectLink.href = kofiOrigin;
    document.head.append(preconnectLink);
  }

  function ensureKofiIframe() {
    if (kofiIframe) return kofiIframe;

    const iframe = document.createElement("iframe");
    iframe.id = "kofiFrame";
    iframe.className = "kofiFrame";
    iframe.src = embedUrl;
    iframe.title = "Panel de donación de Ko-fi para Saosora";
    iframe.allow = "payment";
    iframe.loading = "eager";

    iframe.addEventListener(
      "load",
      () => {
        kofiFrameWrap.dataset.loaded = "true";
        if (kofiFrameStatus) {
          kofiFrameStatus.hidden = true;
        }
      },
      { once: true },
    );

    kofiFrameWrap.append(iframe);
    kofiIframe = iframe;
    return iframe;
  }

  function canTransitionDisplay() {
    if (supportsDisplayTransition !== undefined) {
      return supportsDisplayTransition;
    }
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

  async function closeKofiModal() {
    if (!kofiModal.open) return;

    if (!supportsTopLayerExit()) {
      if (kofiModal.hasAttribute("data-closing")) return;
      kofiModal.setAttribute("data-closing", "");

      const animations = kofiModal.getAnimations({ subtree: true });
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((animation) => animation.finished)),
          new Promise((resolve) => window.setTimeout(resolve, 400)),
        ]);
      }

      if (!kofiModal.hasAttribute("data-closing")) return;
      kofiModal.removeAttribute("data-closing");
    }

    if (kofiModal.open) {
      kofiModal.close();
    }
  }

  function openKofiModal() {
    kofiModal.removeAttribute("data-closing");
    injectKofiPreconnect();

    if (!kofiModal.open) {
      kofiModal.showModal();
    }

    // Montar el iframe tras showModal() y el layout inicial evita fallos de tamaño en simuladores móviles de Chromium.
    if (!kofiIframe) {
      window.requestAnimationFrame(() => {
        if (kofiModal.open) {
          ensureKofiIframe();
        }
      });
    }
  }

  function upgradeKofiTrigger() {
    const triggerButton = document.createElement("button");
    triggerButton.type = "button";
    triggerButton.id = fallbackTrigger.id;
    triggerButton.className = fallbackTrigger.className;

    for (const child of Array.from(fallbackTrigger.childNodes)) {
      if (child.nodeType === Node.ELEMENT_NODE) {
        if (
          child.classList.contains("buttonIconExternal") ||
          child.classList.contains("externalLinkHint")
        ) {
          continue;
        }
      }
      triggerButton.append(child.cloneNode(true));
    }

    triggerButton.addEventListener("pointerdown", injectKofiPreconnect, {
      once: true,
      passive: true,
    });
    triggerButton.addEventListener("focusin", injectKofiPreconnect, {
      once: true,
    });
    triggerButton.addEventListener("click", openKofiModal);

    fallbackTrigger.replaceWith(triggerButton);
  }

  upgradeKofiTrigger();

  if (kofiModalClose) {
    kofiModalClose.addEventListener("click", () => {
      closeKofiModal();
    });
  }

  kofiModal.addEventListener("cancel", (event) => {
    if (!supportsTopLayerExit()) {
      event.preventDefault();
      closeKofiModal();
    }
  });

  kofiModal.addEventListener("close", () => {
    kofiModal.removeAttribute("data-closing");
    kofiModal.returnValue = "";
  });

  // Respaldo de cierre al pulsar fuera cuando el navegador no soporta closedby="any" (p. ej. Safari).
  if (!("closedBy" in HTMLDialogElement.prototype)) {
    const isOutsideDialog = (event) => {
      const rect = kofiModal.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    kofiModal.addEventListener("pointerdown", (event) => {
      pressedOutside = isOutsideDialog(event);
    });
    kofiModal.addEventListener("pointerup", (event) => {
      if (pressedOutside && isOutsideDialog(event)) {
        closeKofiModal();
      }
      pressedOutside = false;
    });
  }
})();
