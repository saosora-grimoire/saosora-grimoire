# AGENTS.md — Guía Técnica del Proyecto

Sitio estático en **Hugo (`v0.170.1`)** para publicar novelas ligeras maquetadas en formato ePub por **Saosora**, miembro de **Zeepubs**.

---

## 1. Convenciones Obligatorias

### Nomenclatura (`camelCase`)
- **Todo identificador nuevo debe escribirse en `camelCase`**, salvo nombres de archivos/carpetas y nombres exigidos por estándares externos.
- **Usan `camelCase`:**
  - Clases CSS: `.siteHeader`, `.headerInner`, `.glassSurface`, `.navLink`, `.footerGrid`, `.backToTop`, `.isScrolled`, `.isVisible`, `.isSwitching`, así como las clases específicas de vista (p. ej. `.homePage`, `.homeHero`, `.heroStats`, `.coverFrame`, `.releaseCard`, `.novelCard`, `.supportCard`, `.socialBanner`).
  - Variables CSS en `:root`: `--colorAccent`, `--bgCanvas`, `--glassBg`, `--textPrimary`, `--easeOut`, `--space4`, etc.
  - IDs HTML: `#siteHeader`, `#mainContent`, `#navMenu`, `#themeToggle`, `#menuButton`, `#backToTop`.
  - IDs de símbolos SVG:
    - En `static/img/svg/main.svg` (globales y redes): `#iconMenu`, `#iconClose`, `#iconThemeDark`, `#iconThemeLight`, `#iconArrowUp`, `#iconSocialX`, `#iconSocialYoutube`.
    - En `static/img/svg/home.svg` (portada): `#iconBook`, `#iconRanking`, `#iconArrowRight`, `#iconArrowUpRight`, `#iconCalendar`, `#iconCollection`, `#iconCommission`, `#iconHeart`.
  - Variables, funciones, constantes y eventos personalizados en JS (`storageKey`, `themeController`, `toggleTheme`, `updateScrollUi`), además de parámetros personalizados en `hugo.toml` (`zeepubsName`, `xHandle`, `xURL`, `youtubeURL`).
- **Excepciones obligatorias por especificación:**
  - Nombres de archivos y directorios (`baseof.html`, `main.css`, `theme.js`, `main.js`, `apple-icon.png`).
  - Atributos estándar HTML/ARIA (`aria-label`, `aria-current`, `aria-expanded`, `aria-controls`, `aria-hidden`, `popovertarget`, `popovertargetaction`, `data-theme`, metadatos `og:*`, `twitter:*`, JSON-LD).
  - Propiedades CSS estándar (`color-scheme`, `backdrop-filter`, `view-transition-name`) y claves reservadas de Hugo.

### Skills del Repositorio (`.agents/skills/`)
Antes de modificar o añadir interfaces, consultar y respetar las pautas ubicadas en `.agents/skills/`:
- `apple-design`: materiales translúcidos, feedback inmediato, jerarquía tipográfica y accesibilidad sensorial.
- `emil-design-eng`: curvas `ease-out` fuertes, duraciones `< 300ms`, animaciones solo con propiedades de compositor (`transform`, `opacity`, `filter`), prohibición de `transition: all` y de `scale(0)`.
- `html`: marcado HTML5 semántico, mínimo ruido estructural, uso de elementos nativos (`<button>`, `<a>`, `[popover]`).
- `modern-web-guidance`: mejores prácticas vigentes del navegador y estrategias de fallback.

---

## 2. Estructura del Repositorio

```text
.
├── hugo.toml                       # Configuración global (baseURL, locale='es', [params])
├── archetypes/default.md           # Plantilla base para nuevo contenido Markdown
├── assets/
│   ├── css/
│   │   ├── main.css                # Estilos comunes (@layer + :root tokens + View Transitions)
│   │   └── home.css                # Estilos específicos de la portada (@layer components)
│   └── js/
│       ├── theme.js                # Carga síncrona en <head> (cero FOUC)
│       └── main.js                 # Carga diferida (popover polyfill, menú móvil, scroll UI)
├── content/
│   └── novelas/                    # Contenido futuro del catálogo de novelas ligeras
├── layouts/
│   ├── _default/baseof.html        # Plantilla base común a todas las páginas
│   └── index.html                  # Portada principal (hero con trayectoria, lanzamientos, destacadas, comisiones/donaciones y X)
└── static/
    ├── fonts/                      # Fuentes WOFF2 autoalojadas: Inter Variable (opsz normal/italic) y Geist Mono Variable (latin + latin-ext)
    ├── robots.txt
    ├── humans.txt
    └── img/
        ├── logo.avif               # Logo principal de marca (usado en navbar y footer con fallback JPG)
        ├── logo.jpg                # Fallback del logo de marca (200x200)
        ├── logo_full.jpg           # Versión original de alta resolución del logo
        ├── icon/                   # apple-icon.png (180x180), favicon-16.png, favicon-32.png, favicon.ico, og.jpg (1200x447)
        └── svg/
            ├── main.svg            # Sprite SVG global del proyecto (no añadir iconos específicos de página)
            └── home.svg            # Sprite SVG específico de la portada (<defs><symbol>...)
```

---

## 3. Arquitectura de Plantillas (`layouts/_default/baseof.html`)

### Bloques disponibles para páginas hijas
Cualquier plantilla que herede de `baseof.html` dispone de cuatro bloques:
1. `{{ define "css" }}{{ end }}`: hojas de estilo específicas de la página. Deben cargarse con Hugo Pipes (`resources.Get ... | minify | fingerprint`).
2. `{{ define "head" }}{{ end }}`: elementos extra en `<head>` (por ejemplo `<link rel="preload" as="image" fetchpriority="high">` para portadas en View Transitions).
3. `{{ define "main" }}{{ end }}`: contenido principal inyectado dentro de `<main id="mainContent" class="siteMain" tabindex="-1">`. Cada página hija debe definir su propio `<h1>` único dentro de este bloque.
4. `{{ define "js" }}{{ end }}`: scripts específicos de página cargados al final del `<body>`.

### Pipeline de recursos comunes (Hugo Pipes)
- `fonts/inter-latin-opsz-normal.woff2` y `fonts/geist-mono-latin-wght-normal.woff2` → precargadas en `<head>` con `<link rel="preload" as="font" type="font/woff2" crossorigin>` (`fetchpriority="low"` en `geist-mono` para no competir con la fuente principal); `latin-ext` e itálica cargan bajo demanda mediante `unicode-range` en `@font-face`.
- `assets/js/theme.js` → cargado de forma **síncrona** en `<head>` inmediatamente después de `<meta name="color-scheme">` para evitar FOUC y estabilizar el tema antes de View Transitions.
- `assets/css/main.css` → compilado con `minify | fingerprint` en `<head>` antes de `{{ block "css" . }}{{ end }}`.
- `assets/css/home.css` → compilado con `minify | fingerprint` únicamente en `layouts/index.html` vía `{{ define "css" }}` (la portada no requiere JS específico, por lo que no utiliza `home.js`).
- `assets/js/main.js` → compilado con `minify | fingerprint` en `<head>` con atributo `defer`.
- Logos de navbar y footer (`baseof.html`) → renderizados mediante `<picture>` con `static/img/logo.avif` como fuente principal y `static/img/logo.jpg` como fallback (`36×36` en navbar y `44×44` con `loading="lazy"` en footer).

### Configuración en `hugo.toml`
- `baseURL = 'https://maquetaciones-saosora.pages.dev'` (Cloudflare Pages).
- `defaultContentLanguage = 'es'` y `locale = 'es'`.
- **Importante (Hugo ≥ 0.158):** no usar `languageCode` (obsoleto en esta versión; usar `locale`).
- Metadatos en `[params]`: `description`, `author`, `zeepubsName`, `xHandle`, `xURL`, `youtubeURL`.

### Rutas planificadas
- Inicio: `/`
- Navegación principal: `/novelas/`, `/ranking/`, `/comisiones/`, `/donaciones/`
- Legal (footer): `/dmca/`, `/privacidad/`
- Enlaces sociales externos: `https://x.com/Saosora_` y `https://www.youtube.com/@Saosora97` (`target="_blank" rel="noopener noreferrer"`).

---

## 4. Subsistema Técnico de Módulos

### A. Sistema de Temas (`assets/js/theme.js` + CSS)
- Solo existen dos temas visibles para el usuario: **`dark`** y **`light`**.
- **Primera carga:** si `localStorage.getItem('themePreference')` no existe o es inválido, detecta `window.matchMedia('(prefers-color-scheme: dark)').matches` y **registra automáticamente** `'dark'` o `'light'` en `localStorage` (`themePreference`).
- **Sincronización DOM:**
  - Actualiza `data-theme="dark|light"` en `<html>`.
  - Actualiza `<meta name="color-scheme" content="dark|light">`.
  - Actualiza `<meta name="theme-color">` (`#0B0D11` en oscuro, `#F5F5F7` en claro).
  - Emite el evento personalizado `themechange` (`detail.theme`) y escucha el evento `storage` para sincronizar entre pestañas.
- **API global:** `window.themeController` expone `getTheme()`, `setTheme(theme)` y `toggleTheme()`.
- **Respaldo sin JS:** `:root` declara `color-scheme: light dark` de base y mapea `<meta name="color-scheme">` mediante `:has(> head > meta[name="color-scheme"][content="dark|light"])`.

### B. Navegación Responsiva y Popover API (`assets/js/main.js`)
- Un único `<nav aria-label="Principal">` y un único `<ul id="navMenu" class="navList">` sirven tanto a escritorio como a móvil.
- Punto de corte: `(min-width: 44rem)` (`704px`).
- En móvil (`< 44rem`), `#navMenu` lleva `popover="auto"` y se abre/cierra mediante `#menuButton` (`popovertarget="navMenu"` y `popovertargetaction="toggle"`).
- En escritorio (`>= 44rem`), `main.js` cierra el popover si estuviera abierto y elimina el atributo `popover` mediante `removeAttribute('popover')`.
- **Regla crítica del polyfill:** nunca acceder a la propiedad JS `.popover`; usar exclusivamente `setAttribute('popover', 'auto')` / `removeAttribute('popover')`. Cuando falta `Object.hasOwn(HTMLElement.prototype, 'popover')`, `main.js` importa dinámicamente `@oddbird/popover-polyfill` desde `unpkg`. En CSS se combinan ambos estados con `:where(:popover-open, .\:popover-open)`.

### C. Scroll UI y "Volver arriba" (`assets/js/main.js`)
- Se utiliza un listener `scroll` pasivo con throttling por `requestAnimationFrame` (evitando centinelas DOM `0×0` con `IntersectionObserver`).
- Umbrales:
  - `scrollY > 12`: añade `.isScrolled` a `#siteHeader`.
  - `scrollY > 280`: añade `.isVisible` a `#backToTop`.
- Si `#backToTop` pierde visibilidad mientras tiene el foco de teclado, el foco se traslada a `#mainContent` con `{ preventScroll: true }`.

### D. Sprites SVG (`static/img/svg/main.svg` y `static/img/svg/home.svg`)
Todo icono nuevo debe añadirse dentro de `<defs>` con su propio `viewBox` y usando `currentColor` en `fill` o `stroke` para adaptarse automáticamente a los modos claro y oscuro.
- **`static/img/svg/main.svg`:** reservado exclusivamente para iconos globales del layout y marcas oficiales (`iconMenu`, `iconClose`, `iconThemeDark`, `iconThemeLight`, `iconArrowUp`, `iconSocialX`, `iconSocialYoutube`). No modificar este archivo con iconos específicos de una sola página; crear un sprite dedicado por vista cuando haga falta.
- **`static/img/svg/home.svg`:** sprite específico de la portada (`iconBook`, `iconRanking`, `iconArrowRight`, `iconArrowUpRight`, `iconCalendar`, `iconCollection`, `iconCommission`, `iconHeart`).

### E. View Transitions API, `@container` y particularidad de `tdewolff/minify`
- Cross-document View Transitions está habilitado con `@view-transition { navigation: auto; }` dentro de `@media (prefers-reduced-motion: no-preference)` (desactivado en `reduce`).
- `<link rel="expect" href="#mainContent" blocking="render" />` en `baseof.html` asegura que el navegador parsee `<main>` antes de capturar la instantánea de transición.
- **Trampa conocida del minificador CSS de Hugo (`tdewolff`):** `tdewolff` convierte a minúsculas los nombres dentro de pseudo-elementos funcionales como `::view-transition-group(...)` (p. ej. `siteHeader` → `siteheader`), mientras preserva mayúsculas en la propiedad `view-transition-name:`. Dado que `view-transition-name` es sensible a mayúsculas, cualquier identificador usado junto a `::view-transition-*(nombre)` debe escribirse en una sola palabra minúscula (como `header`, usado en `.siteHeader`). Para portadas de novelas ligeras futuras, usar identificadores en minúsculas únicos por obra (por ejemplo `view-transition-name: novelcover-{{ .File.ContentBaseName | lower }}`). En contraste, los nombres de contenedores `camelCase` usados en `container:` / `@container` (como `homeSection`) sí conservan su capitalización tras minificar.

---

## 5. Comandos de Desarrollo y Compilación

- **Servidor local con minificación y limpieza completa:**
  ```sh
  hugo server --gc --minify --cleanDestinationDir
  ```
- **Compilación de producción:**
  ```sh
  hugo --gc --minify --cleanDestinationDir
  ```
- Los directorios `/public/` y `/resources/` están ignorados en `.gitignore`.

---

## 6. Pendientes Técnicos Conocidos
- Conectar con datos reales las secciones pendientes de `layouts/index.html` (**Últimos lanzamientos** con 2 volúmenes y **Novelas destacadas** con 3 novelas) cuando existan las fichas en `content/novelas/`.
- Crear plantillas para las secciones y taxonomías (`/novelas/`, `/ranking/`, `/comisiones/`, `/donaciones/`, `/dmca/`, `/privacidad/` y taxonomías de Hugo para eliminar el aviso `found no layout file for "html" for kind "taxonomy"`).
- Completar `static/robots.txt` y `static/humans.txt` cuando corresponda.
