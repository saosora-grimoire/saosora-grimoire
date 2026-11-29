(() => {
  // Polyfill oficial condicional de Popover API para navegadores sin soporte nativo.
  if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
    import("https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js");
  }

  const themeLabels = {
    dark: "Modo oscuro activo. Cambiar a modo claro",
    light: "Modo claro activo. Cambiar a modo oscuro",
  };

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  );
  const wideNavMedia = window.matchMedia("(min-width: 44rem)");

  const siteHeader = document.getElementById("siteHeader");
  const themeToggle = document.getElementById("themeToggle");
  const menuButton = document.getElementById("menuButton");
  const navMenu = document.getElementById("navMenu");
  const backToTop = document.getElementById("backToTop");
  const mainContent = document.getElementById("mainContent");

  let themeTransitionTimer = 0;

  function syncThemeButton() {
    if (!themeToggle || !window.themeController) return;
    const theme = window.themeController.getTheme();
    themeToggle.setAttribute(
      "aria-label",
      themeLabels[theme] || themeLabels.light,
    );
  }

  if (themeToggle && window.themeController) {
    syncThemeButton();

    themeToggle.addEventListener("click", () => {
      if (!prefersReducedMotion.matches) {
        window.clearTimeout(themeTransitionTimer);
        themeToggle.classList.add("isSwitching");
        themeTransitionTimer = window.setTimeout(() => {
          themeToggle.classList.remove("isSwitching");
        }, 180);
      }

      window.themeController.toggleTheme();
    });

    window.addEventListener("themechange", syncThemeButton);
  }

  // Navegación responsiva con Popover API únicamente en vista estrecha.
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

  function syncMenuButtonState(isOpen) {
    if (!menuButton) return;
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute(
      "aria-label",
      isOpen ? "Cerrar menú" : "Abrir menú",
    );
  }

  function syncNavLayout() {
    if (!navMenu) return;

    if (wideNavMedia.matches) {
      if (isPopoverOpen(navMenu) && typeof navMenu.hidePopover === "function") {
        navMenu.hidePopover();
      }
      navMenu.removeAttribute("popover");
      syncMenuButtonState(false);
    } else {
      navMenu.setAttribute("popover", "auto");
      syncMenuButtonState(isPopoverOpen(navMenu));
    }
  }

  if (navMenu && menuButton) {
    syncNavLayout();
    wideNavMedia.addEventListener("change", syncNavLayout);

    navMenu.addEventListener("toggle", (event) => {
      const isOpen = event.newState
        ? event.newState === "open"
        : isPopoverOpen(navMenu);
      syncMenuButtonState(isOpen);
    });

    navMenu.addEventListener("click", (event) => {
      const link = event.target.closest('a[href^="#"]');
      if (
        link &&
        !wideNavMedia.matches &&
        typeof navMenu.hidePopover === "function"
      ) {
        navMenu.hidePopover();
      }
    });
  }

  // Estado de scroll para navbar flotante y botón "Volver arriba".
  const headerScrollThreshold = 12;
  const backToTopThreshold = 280;
  let scrollFrameId = 0;

  function updateScrollUi() {
    scrollFrameId = 0;
    const currentScrollY = window.scrollY || window.pageYOffset || 0;

    if (siteHeader) {
      siteHeader.classList.toggle(
        "isScrolled",
        currentScrollY > headerScrollThreshold,
      );
    }

    if (backToTop) {
      const wasVisible = backToTop.classList.contains("isVisible");
      const shouldShow = currentScrollY > backToTopThreshold;

      if (wasVisible !== shouldShow) {
        backToTop.classList.toggle("isVisible", shouldShow);

        if (
          !shouldShow &&
          document.activeElement === backToTop &&
          mainContent
        ) {
          mainContent.focus({ preventScroll: true });
        }
      }
    }
  }

  function scheduleScrollUi() {
    if (scrollFrameId !== 0) return;
    scrollFrameId = window.requestAnimationFrame(updateScrollUi);
  }

  updateScrollUi();
  window.addEventListener("scroll", scheduleScrollUi, { passive: true });
  window.addEventListener("resize", scheduleScrollUi, { passive: true });
  window.addEventListener("pageshow", updateScrollUi);

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion.matches ? "auto" : "smooth",
      });
    });
  }
})();
