(() => {
  const storageKey = "themePreference";
  const validThemes = ["dark", "light"];
  const themeColors = {
    light: "#F5F5F7",
    dark: "#0B0D11",
  };

  const root = document.documentElement;
  const metaColorScheme = document.querySelector('meta[name="color-scheme"]');
  const metaThemeColor = document.querySelector('meta[name="theme-color"]');
  const prefersDarkMedia = window.matchMedia("(prefers-color-scheme: dark)");

  function readStoredTheme() {
    try {
      const saved = window.localStorage.getItem(storageKey);
      return validThemes.includes(saved) ? saved : null;
    } catch {
      return null;
    }
  }

  function writeStoredTheme(theme) {
    try {
      window.localStorage.setItem(storageKey, theme);
    } catch {
      // Ignorar errores si el almacenamiento está restringido por privacidad.
    }
  }

  function getSystemTheme() {
    return prefersDarkMedia.matches ? "dark" : "light";
  }

  function applyTheme(theme, shouldPersist = true) {
    const resolvedTheme = validThemes.includes(theme)
      ? theme
      : getSystemTheme();

    if (shouldPersist) {
      writeStoredTheme(resolvedTheme);
    }

    root.setAttribute("data-theme", resolvedTheme);

    if (metaColorScheme) {
      metaColorScheme.setAttribute("content", resolvedTheme);
    }

    if (metaThemeColor) {
      metaThemeColor.setAttribute("content", themeColors[resolvedTheme]);
    }

    window.dispatchEvent(
      new CustomEvent("themechange", {
        detail: {
          theme: resolvedTheme,
        },
      }),
    );

    return resolvedTheme;
  }

  function getTheme() {
    const current = root.getAttribute("data-theme");
    if (validThemes.includes(current)) {
      return current;
    }
    return readStoredTheme() || getSystemTheme();
  }

  function toggleTheme() {
    const nextTheme = getTheme() === "dark" ? "light" : "dark";
    return applyTheme(nextTheme, true);
  }

  // En la primera carga, detecta el tema del sistema y lo registra internamente.
  const initialTheme = readStoredTheme() ?? getSystemTheme();
  applyTheme(initialTheme, true);

  window.addEventListener("storage", (event) => {
    if (event.key === storageKey || event.key === null) {
      const stored = readStoredTheme();
      if (stored) {
        applyTheme(stored, false);
      }
    }
  });

  window.themeController = {
    getTheme,
    setTheme: (theme) => applyTheme(theme, true),
    toggleTheme,
  };
})();
