# AGENTS.md — Guía Técnica del Proyecto

Sitio estático en **Hugo (`v0.170.1`)** para publicar novelas ligeras maquetadas en formato ePub por **Saosora**, miembro de **Zeepubs**.

---

## 1. Convenciones Obligatorias

### Nomenclatura (`camelCase`)
- **Todo identificador nuevo debe escribirse en `camelCase`**, salvo nombres de archivos/carpetas y nombres exigidos por estándares externos.
- **Usan `camelCase`:**
  - Clases CSS: `.siteHeader`, `.headerInner`, `.glassSurface`, `.navLink`, `.footerGrid`, `.backToTop`, `.isScrolled`, `.isVisible`, `.isSwitching`, las clases de portada (`.homePage`, `.homeHero`, `.heroStats`, `.coverFrame`, `.releaseCard`, `.novelCard`, `.supportCard`, `.profileCard`, `.videoStage`, `.videoFacade`, `.videoPoster`, `.videoTrigger`, `.videoPlayBadge`, `.videoEmbed`, `.videoMetaBar`, `.videoExternalLink`, `.profileContent`, `.profileTags`, `.profileTag`, `.profileLead`, `.profileBody`, `.profileAccentText`, `.profileCode`, `.socialBanner`) y las de catálogo/ficha de novela (`.catalogCardByline`, `.catalogAdultBadge`, `.novelPage`, `.novelHero`, `.novelMetaBadges`, `.novelAdultBadge`, `.novelSynopsis`, `.novelSynopsisContent`, `.novelSynopsisToggle`, `.novelSynopsisToggleLabel`, `.novelSynopsisToggleIcon`, `.isReady`, `.isCollapsible`, `.isExpanded`, `.isAnimated`, `.novelNote`, `.downloadsSection`, `.scanGroup`, `.volumesGrid`, `.volumeCard`, `.volumeTrigger`, `.volumeHeading`, `.volumeVariantBadge`, `.volumeStatusBadge`, `.volumeStatusIcon`, `.isPatreon`, `.novelDetails`, `.downloadModal`, `.modalVariantBadge`, `.modalPatreonBadge`, `.modalPatreonNote`, `.modalPatreonNoteIcon`, `.modalButtonPatreon`).
  - Variables CSS en `:root`: `--colorAccent`, `--colorPatreon`, `--colorPatreonSoft`, `--colorPatreonHoverBg`, `--colorPatreonBorder`, `--colorDangerSoft`, `--colorDangerBorder`, `--bgCanvas`, `--glassBg`, `--textPrimary`, `--easeOut`, `--space4`, etc.
  - IDs HTML: `#siteHeader`, `#mainContent`, `#navMenu`, `#themeToggle`, `#menuButton`, `#backToTop`, `#novelSynopsisContent`, `#novelSynopsisToggle`, `#sortVolumesButton`, `#sortStatus`, `#downloadModal`, `#downloadModalClose`, `#downloadModalTitle`, `#modalPatreonBadge`, `#downloadModalGroup`, `#modalTranslator`, `#modalScan`, `#modalTypesetter`, `#modalUpdated`, `#modalPatreonNote`, `#modalActions`, `#modalDriveLink`, `#modalMediafireLink`, `#modalPatreonLink`, `#modalEmptyLinks`.
  - IDs de símbolos SVG:
    - En `static/img/svg/main.svg` (globales y redes): `#iconMenu`, `#iconClose`, `#iconThemeDark`, `#iconThemeLight`, `#iconArrowUp`, `#iconSocialX`, `#iconSocialYoutube`, `#iconSocialPatreon`.
    - En `static/img/svg/home.svg` (portada): `#iconBook`, `#iconRanking`, `#iconArrowRight`, `#iconArrowUpRight`, `#iconCalendar`, `#iconCollection`, `#iconCommission`, `#iconHeart`, `#iconPlay`.
    - En `static/img/svg/novela.svg` (ficha de novela): `#iconNote`, `#iconSortAsc`, `#iconSortDesc`, `#iconCalendar`, `#iconDownload`, `#iconExternal`, `#iconChevronDown`.
  - Variables, funciones, constantes y eventos personalizados en JS (`storageKey`, `themeController`, `toggleTheme`, `updateScrollUi`, `injectYoutubePreconnect`, `createVideoIframe`, `activateVideoFacade`, `upgradeVideoTrigger`, `initVideoFacades`, `setSynopsisExpanded`, `syncSynopsisOverflow`, `applySortOrder`, `reorderContainer`, `openDownloadModal`, `closeDownloadModal`, `supportsTopLayerExit`), parámetros personalizados en `hugo.toml` (`xHandle`, `xURL`, `youtubeURL`, `patreonURL`, `coversBaseURL`) y claves personalizadas de front matter (`nombreJapones`, `nombreIngles`, `autor`, `ilustrador`, `demografia`, `generos`, `portada`, `contenidoAdulto`, `nota`, `sinopsis`, `descargas`, `grupo`, `slugGrupo`, `volumenes`, `numero`, `variante`, `orden`, `sufijoPortada`, `archivoPortada`, `estado`, `fechaActualizacion`, `creditos`, `traductor`, `maquetador`, `drive`, `mediafire`, `patreon`).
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
├── archetypes/
│   ├── default.md                  # Plantilla base para contenido general
│   └── novelas.md                  # Plantilla YAML base para fichas de novelas ligeras
├── assets/
│   ├── css/
│   │   ├── main.css                # Estilos comunes (@layer + :root tokens + View Transitions)
│   │   ├── home.css                # Estilos específicos de la portada (@layer components)
│   │   └── novel.css               # Estilos específicos de la ficha de novela (@layer components)
│   └── js/
│       ├── theme.js                # Carga síncrona en <head> (cero FOUC)
│       ├── main.js                 # Carga diferida (popover polyfill, menú móvil, scroll UI)
│       ├── home.js                 # Patrón façade para el video de YouTube en portada (carga diferida al clic)
│       └── novel.js                # Acordeón de sinopsis, ordenamiento de volúmenes y modal de descarga en fichas
├── content/
│   └── novelas/                    # Fichas Markdown (YAML) de novelas ligeras (incluye fichas de prueba)
├── layouts/
│   ├── _default/baseof.html        # Plantilla base común a todas las páginas
│   ├── novelas/single.html         # Ficha individual de novela (cabecera, nota, descargas por grupo, detalles, modal)
│   └── index.html                  # Portada principal (hero, lanzamientos, destacadas, comisiones/donaciones, perfil con fachada de YouTube y X)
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
            ├── home.svg            # Sprite SVG específico de la portada (<defs><symbol>...)
            └── novela.svg          # Sprite SVG específico de las fichas de novela (<defs><symbol>...)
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
- `assets/css/home.css` y `assets/js/home.js` → compilados con `minify | fingerprint` únicamente en `layouts/index.html` mediante `{{ define "css" }}` y `{{ define "js" }}` (`defer`).
- `assets/css/novel.css` y `assets/js/novel.js` → compilados con `minify | fingerprint` únicamente en `layouts/novelas/single.html` mediante `{{ define "css" }}` y `{{ define "js" }}` (`defer`). En `{{ define "head" }}`, se emite `<link rel="preconnect">` al origen de `site.Params.coversBaseURL` y `<link rel="preload" as="image" type="image/avif" fetchpriority="high">` para la portada principal (View Transitions y LCP).
- `assets/js/main.js` → compilado con `minify | fingerprint` en `<head>` con atributo `defer`.
- Logos de navbar y footer (`baseof.html`) → renderizados mediante `<picture>` con `static/img/logo.avif` como fuente principal y `static/img/logo.jpg` como fallback (`36×36` en navbar y `44×44` con `loading="lazy"` en footer).

### Configuración en `hugo.toml`
- `baseURL = 'https://saosora-grimoire.pages.dev'` (Cloudflare Pages).
- `defaultContentLanguage = 'es'` y `locale = 'es'`.
- **Importante (Hugo ≥ 0.158):** no usar `languageCode` (obsoleto en esta versión; usar `locale`).
- Metadatos en `[params]`: `description`, `author`, `xHandle`, `xURL`, `youtubeURL`, `coversBaseURL` (`https://img.saosoragrimoire.com`, bucket público en Cloudflare R2 para portadas).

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

### D. Sprites SVG (`static/img/svg/main.svg`, `home.svg` y `novela.svg`)
Todo icono nuevo debe añadirse dentro de `<defs>` con su propio `viewBox` y usando `currentColor` en `fill` o `stroke` para adaptarse automáticamente a los modos claro y oscuro.
- **`static/img/svg/main.svg`:** reservado exclusivamente para iconos globales del layout y marcas oficiales (`iconMenu`, `iconClose`, `iconThemeDark`, `iconThemeLight`, `iconArrowUp`, `iconSocialX`, `iconSocialYoutube`). No modificar este archivo con iconos específicos de una sola página; crear un sprite dedicado por vista cuando haga falta.
- **`static/img/svg/home.svg`:** sprite específico de la portada (`iconBook`, `iconRanking`, `iconArrowRight`, `iconArrowUpRight`, `iconCalendar`, `iconCollection`, `iconCommission`, `iconHeart`, `iconPlay`).
- **`static/img/svg/novela.svg`:** sprite específico de las fichas de novela (`iconNote`, `iconSortAsc`, `iconSortDesc`, `iconCalendar`, `iconDownload`, `iconExternal`, `iconChevronDown`).

### E. View Transitions API, `@container` y particularidad de `tdewolff/minify`
- Cross-document View Transitions está habilitado con `@view-transition { navigation: auto; }` dentro de `@media (prefers-reduced-motion: no-preference)` (desactivado en `reduce`).
- `<link rel="expect" href="#mainContent" blocking="render" />` en `baseof.html` asegura que el navegador parsee `<main>` antes de capturar la instantánea de transición.
- **Trampa conocida del minificador CSS de Hugo (`tdewolff`):** `tdewolff` convierte a minúsculas los nombres dentro de pseudo-elementos funcionales como `::view-transition-group(...)` (p. ej. `siteHeader` → `siteheader`), mientras preserva mayúsculas en la propiedad `view-transition-name:`. Dado que `view-transition-name` es sensible a mayúsculas, cualquier identificador usado junto a `::view-transition-*(nombre)` debe escribirse en una sola palabra minúscula (como `header`, usado en `.siteHeader`). Para portadas principales de novelas ligeras se asigna `view-transition-name: novelcover-<id>` (3 dígitos, minúsculas; nunca en las portadas de volúmenes), desactivado en `prefers-reduced-motion: reduce`. En contraste, los nombres de contenedores `camelCase` usados en `container:` / `@container` (`homeSection`, `novelPage`, `novelSection`) sí conservan su capitalización tras minificar. Además, un elemento con `container-type` solo puede consultarse desde sus descendientes (nunca sobre sí mismo).

### F. Fichas de Novelas, Portadas y Modal de Descarga (`layouts/novelas/single.html` + `assets/js/novel.js`)
- **Esquema YAML (`content/novelas/*.md` y `archetypes/novelas.md`):**
  - Campos principales: `title`, `description`, `id` (3 dígitos `"001"`–`"999"`, uso interno — nunca se muestra en UI), `nombreJapones`, `nombreIngles`, `autor`, `ilustrador`, `demografia`, `generos`, `portada` (ruta acortada con grupo y volumen, sin `id` ni extensión, ej. `"every-translation/v01"`), `nota` (opcional, soporta Markdown multilínea), `sinopsis` (soporta Markdown multilínea con `|`) y `descargas`.
  - Dentro de `descargas`, cada grupo define `grupo` (nombre visible), `slugGrupo` opcional y `volumenes`. Por defecto `slugGrupo` se deriva de `grupo` mediante `urlize` colapsando guiones múltiples; debe indicarse `slugGrupo` explícito en `kebab-case` ASCII sin tildes ni caracteres especiales siempre que el nombre visible difiera de la carpeta real en `portadas/<id>/<slugGrupo>/` (p. ej. `"Domen Translations"` → `slugGrupo: "gambarimasu-translations"`, `"Vlady Pasos"` → `slugGrupo: "anime-y-traducciones"`, o nombres con `&`, apóstrofos o tildes).
  - Cada volumen define `numero` (entero o decimal como `5.5` o `8.5`), `estado` (`"publicado"` | `"no publicado"`), `fechaActualizacion` (`YYYY-MM-DD`), `creditos` (`traductor`, `grupo` heredable del grupo padre si se omite, `maquetador`), `drive` y `mediafire` (o `patreon` con la URL directa a la publicación cuando el volumen es exclusivo de Patreon).
  - Claves opcionales por volumen para sufijos y variantes:
    - `sufijoPortada` (ej. `"-ex"`, `"-plus"`, `"-plus2"`, `"-chj-bn"`, `"-eng"`): sufijo añadido al nombre base `vXX`/`vXX.Y` (ej. `v05.5-ex`, `v14-plus2`, `v01-chj-bn`).
    - `archivoPortada` (ej. `"v12-parte-2-eng"`): nombre base completo del archivo sin extensión; tiene prioridad sobre `numero` + `sufijoPortada` cuando cambia el patrón base.
    - `variante` (ej. `"Ex"`, `"+"`, `"++"`, `"Parte 2 · ENG"`, `"CHJ · B&N"`; se acepta `etiqueta` como alias de respaldo): etiqueta legible de edición, parte o idioma. Las variantes que comienzan con `+` (`"+"`, `"++"`) se adjuntan directamente al número (`Vol. 14+` / `Volumen 14+`); el resto se muestra con `.volumeVariantBadge` junto al número en `.volumeCard` y en `#downloadModalTitle`, además de incluirse en `aria-label` y `data-volume-label` (`Volumen 5.5 Ex`, `Volumen 1 (CHJ · B&N)`).
    - `orden` (decimal opcional, ej. `5.51`, `14.1`, `14.2`, `12.2`): clave numérica para desempatar variantes que comparten el mismo `numero`.
- **Resolución de portadas y variantes (`coversBaseURL`):**
  - Portada principal: `<coversBaseURL>/<id>/<portada>.avif` con fallback `.jpg` (ej. `001/onigiri-novels/v01.avif`) usando `<picture>`, `<link rel="preconnect">` al origen de R2 y `<link rel="preload" as="image" type="image/avif" fetchpriority="high">` en `{{ define "head" }}` más `fetchpriority="high"` en `<img>`.
  - Portada por volumen: `<coversBaseURL>/<id>/<grupoSlug>/<archivo>.avif` con fallback `.jpg`. Sin `archivoPortada`, la parte entera de `numero` se rellena a 2 dígitos conservando decimales (`1` → `v01`, `5.5` → `v05.5`, `8.5` → `v08.5`, `10.5` → `v10.5`) y se concatena `sufijoPortada` si existe. En pantalla se muestra `Vol. <numero>` (sin ceros a la izquierda) más la variante.
  - Las fichas cargan directamente las portadas desde `coversBaseURL` (`https://img.saosoragrimoire.com`) mediante `<picture>` (AVIF principal y JPG de respaldo).
- **Sinopsis, ordenamiento e interacción:**
  - `.novelSynopsis` limita la sinopsis a `7` líneas (`--synopsisMaxLines: 7` en unidades `lh`) mediante `#novelSynopsisContent` y muestra `#novelSynopsisToggle` únicamente cuando el texto supera ese límite. Para evitar saltos o parpadeos en el primer pintado, `:root[data-theme] .novelSynopsis:not(.isReady) .novelSynopsisContent` aplica `max-block-size: calc(var(--synopsisMaxLines) * 1lh); overflow: clip;` desde CSS cuando JS está activo, y un `<script>` inline inmediatamente posterior a `.novelSynopsis` en `layouts/novelas/single.html` mide `scrollHeight` de forma síncrona antes de cerrar `#mainContent`, asigna `.isCollapsible`, descubre u oculta `#novelSynopsisToggle` y añade `.isReady`.
  - `assets/js/novel.js` gestiona la interacción de `#novelSynopsisToggle` (añadiendo `.isAnimated` al pulsar para transicionar `block-size` con `interpolate-size: allow-keywords` y actualizando `aria-expanded` y la etiqueta entre `"Leer más"` y `"Mostrar menos"`) y recalcula el desbordamiento sin animación al cambiar el ancho (`ResizeObserver` con respaldo `resize`) o al cargar las fuentes (`document.fonts?.ready`).
  - Para cada volumen, `sortKey` toma `float(orden)` cuando `orden` está presente (incluso `0`) y `float(numero)` en caso contrario. Hugo renderiza cada grupo ordenado inicialmente con `sort ... "sortKey" "asc"` y expone `data-volume-order="{{ .sortKey }}"` en cada `.volumeCard`.
  - `#sortVolumesButton` alterna ascendente ↔ descendente reordenando los nodos DOM existentes mediante `Element.prototype.moveBefore` (respaldo `append()`) usando `data-volume-order` y anuncia el cambio una sola vez en `#sortStatus` (`role="status"`).
  - Los volúmenes con `estado: "no publicado"` permanecen visibles con botón `disabled` y el badge `No publicado` junto al bloque `.volumeHeading` (atenuado junto con la portada) debajo de la portada. Cuando un volumen publicado incluye `patreon` (no vacío), muestra la badge `.volumeStatusBadge.isPatreon` (`Patreon`) en la tarjeta y en la cabecera de la modal (`#modalPatreonBadge`), despliega `#modalPatreonNote` y reemplaza los botones de Drive/MediaFire por el botón único `#modalPatreonLink` (`Ir a Patreon`) hacia la publicación.
  - Al pulsar cualquier volumen publicado se abre el `<dialog id="downloadModal">` nativo (`showModal()`, `closedby="any"` + respaldo `pointerdown`/`pointerup`, bloqueo de scroll con `:root:has(#downloadModal[open]) { overflow: hidden; }` respaldado por `scrollbar-gutter: stable` en `:root`, `overscroll-behavior: contain` y cierre animado con respaldo `[data-closing]` cuando faltan `overlay` o transición discreta de `display`). `openDownloadModal()` lee `data-volume-base`, `data-volume-variant`, `data-volume-label`, `data-patreon`, `data-drive` y `data-mediafire` de `.volumeTrigger` para mostrar el título completo con su `.volumeVariantBadge.modalVariantBadge` (y `#modalPatreonBadge` si corresponde) dentro de `#downloadModalTitle`, alternando entre el enlace de Patreon y los enlaces de descarga estándar.

### G. Sección Perfil y Fachada Ligera de YouTube (`layouts/index.html` + `assets/js/home.js`)
- La sección **Perfil** en portada (entre *Comisiones y donaciones* y *Novedades en X*) evita cargar `<iframe>` ni scripts de YouTube al abrir la página utilizando el patrón **Façade**.
- El ID del video (`okSH7IMoTwY`) está definido directamente en `layouts/index.html`. La fachada mantiene proporción `16 / 9` (`aspect-ratio: 16 / 9`, `max-inline-size: 36rem`) con miniatura diferida (`sddefault.webp` con respaldo `sddefault.jpg` desde `i.ytimg.com`, `loading="lazy"`, `decoding="async"`, `width="640"`, `height="480"`).
- Las capas de la fachada (`.videoFacade picture`, `.videoPoster`, `.videoEmbed`) se posicionan con `position: absolute; inset: 0;` y la miniatura aplica `object-fit: cover; transform: scale(1.01)` para recortar las franjas negras superior e inferior incluidas por YouTube en `sddefault`.
- **Mejora progresiva:** en el HTML estático `.videoTrigger` es un enlace `<a href="https://youtu.be/okSH7IMoTwY" ...>`. Al ejecutarse `assets/js/home.js`, lo sustituye por `<button type="button" class="videoTrigger">`, inyecta `<link rel="preconnect" href="https://www.youtube-nocookie.com">` bajo demanda (`pointerdown` o `focusin`) y, al activar, reemplaza la fachada por `<iframe class="videoEmbed" src="https://www.youtube-nocookie.com/embed/<id>?autoplay=1&rel=0" ...>` transfiriendo el foco al reproductor (`focus({ preventScroll: true })`).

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
- Sustituir las fichas de prueba (`001` y `002`) por las novelas definitivas en `content/novelas/`.
- Conectar con datos reales las secciones pendientes de `layouts/index.html` (**Últimos lanzamientos** con 2 volúmenes y **Novelas destacadas** con 3 novelas) tomando los datos de `content/novelas/`.
- Crear plantillas para las secciones y taxonomías (`/novelas/` listado, `/ranking/`, `/comisiones/`, `/donaciones/`, `/dmca/`, `/privacidad/` y taxonomías de Hugo para eliminar el aviso `found no layout file for "html" for kind "taxonomy"`).
- Completar `static/robots.txt` y `static/humans.txt` cuando corresponda.
