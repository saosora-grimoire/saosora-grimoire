# AGENTS.md — Guía Técnica del Proyecto

Sitio estático en **Hugo (`v0.170.1`)** para publicar novelas ligeras maquetadas en formato ePub por **Saosora**, miembro de **Zeepubs**.

> **Regla de mantenimiento:** Este documento es la fuente de verdad técnica y se escribe **siempre en presente**, describiendo únicamente cómo funciona el proyecto hoy. No incluyas historial de cambios, implementaciones pasadas, rutas o tareas futuras, inventarios exhaustivos de clases CSS o símbolos SVG, ni reglas copiadas de `.agents/skills/` (el entorno ya las carga en contexto). Limita este archivo a arquitectura, plantillas, esquemas de datos, JS, compilación y automatización; la parte visual y de interacción pertenece a [DESIGN.md](DESIGN.md).

---

## 1. Convenciones Obligatorias

### Nomenclatura (`camelCase`)

- **Todo identificador propio nuevo debe escribirse en `camelCase`**: clases CSS, variables CSS en `:root`, IDs HTML y de símbolos SVG, variables/funciones/eventos en JS, claves en `[params]` de `hugo.toml` y claves personalizadas de front matter.
- **Excepciones obligatorias por especificación:**
  - Nombres de archivos y directorios (`baseof.html`, `main.css`, `fetch-ranking.js`, `apple-icon.png`).
  - Slugs de rutas y carpetas en R2 (`kebab-case` ASCII).
  - Atributos estándar HTML/ARIA (`aria-label`, `aria-current`, `popovertarget`, `data-*`, metadatos `og:*`, `twitter:*`, JSON-LD).
  - Propiedades CSS estándar y claves reservadas de Hugo.

### Skills del Repositorio

Las pautas de HTML, diseño visual, accesibilidad y estándares web vigentes residen en `.agents/skills/`; consúltalas directamente cuando corresponda sin duplicar sus reglas aquí.

---

## 2. Estructura del Repositorio

```text
.
├── .github/workflows/
│   └── update-ranking.yml      # Cron diario que ejecuta fetch-ranking.js y actualiza data/ranking.json
├── hugo.toml                   # Configuración global (baseURL, locale='es', [params])
├── archetypes/
│   ├── default.md              # Plantilla base para contenido general
│   └── novelas.md              # Plantilla YAML base para fichas de novelas ligeras
├── assets/
│   ├── css/                    # Hojas por vista (<vista>.css), legal.css compartido y main.css común
│   └── js/                     # theme.js (head síncrono), main.js (diferido) y scripts por vista (<vista>.js)
├── content/
│   ├── comisiones/_index.md    # Sección del servicio de comisiones
│   ├── dmca/_index.md          # Sección legal DMCA y derechos de autor
│   ├── donaciones/_index.md    # Sección de donaciones e historial editable en front matter
│   ├── novelas/                # Fichas Markdown (YAML) de novelas ligeras y _index.md
│   ├── privacidad/_index.md    # Sección de política de privacidad
│   ├── ranking/_index.md       # Sección del ranking
│   └── sobre-mi/_index.md      # Sección Sobre mí con contenido editable en Markdown
├── data/
│   ├── latest-releases.json    # Últimos 2 lanzamientos detectados desde el historial de Git
│   └── ranking.json            # Estadísticas de visitas (7, 21 y 30 días) generadas desde Cloudflare RUM
├── layouts/
│   ├── _default/baseof.html    # Plantilla base común a todas las páginas
│   ├── partials/               # catalogItems.html y latestReleases.html (con partialCached)
│   ├── comisiones/list.html    # Vista estática de comisiones
│   ├── dmca/list.html          # Vista estática de DMCA y derechos de autor
│   ├── donaciones/list.html    # Vista estática de donaciones
│   ├── novelas/                # single.html, list.html y list.json (índice JSON del catálogo)
│   ├── privacidad/list.html    # Vista estática de política de privacidad
│   ├── ranking/list.html       # Vista de ranking con datos embebidos en JSON
│   ├── sobre-mi/list.html      # Vista estática Sobre mí que renderiza Markdown (.Content)
│   ├── 404.html                # Página de error 404
│   └── index.html              # Portada principal
├── scripts/
│   ├── fetch-ranking.js        # Consulta GraphQL a Cloudflare Analytics y genera data/ranking.json
│   └── latest-releases.js      # Analiza el historial de Git y genera data/latest-releases.json
└── static/
    ├── fonts/                  # Fuentes WOFF2 autoalojadas (Inter Variable y Geist Mono Variable)
    ├── robots.txt
    └── img/                    # logo.avif / logo.png, icon/, gif/ y sprites en svg/
```

---

## 3. Arquitectura de Plantillas y Configuración

### Bloques en `layouts/_default/baseof.html`

Las plantillas hijas disponen de cuatro bloques:

1. `{{ define "css" }}{{ end }}`: hojas específicas de la vista compiladas con `resources.Get ... | minify | fingerprint`.
2. `{{ define "head" }}{{ end }}`: etiquetas extra en `<head>` (por ejemplo `<link rel="preconnect">` al origen de portadas y `<link rel="preload" as="image" fetchpriority="high">`).
3. `{{ define "main" }}{{ end }}`: contenido principal dentro de `<main id="mainContent" class="siteMain" tabindex="-1">`, con un único `<h1>` por página.
4. `{{ define "js" }}{{ end }}`: scripts específicos de la vista cargados al final de `<body>` con `defer`.

### Pipeline de Recursos Comunes

- **Fuentes:** precarga en `<head>` de `inter-latin-opsz-normal.woff2` y `geist-mono-latin-wght-normal.woff2` (`fetchpriority="low"` en Geist Mono); los subconjuntos `latin-ext` e itálica cargan bajo demanda por `unicode-range`.
- **Tema inicial:** `assets/js/theme.js` se carga de forma **síncrona** en `<head>` tras `<meta name="color-scheme">` para evitar FOUC.
- **Estilos y JS comunes:** `assets/css/main.css` y `assets/js/main.js` (`defer`) se compilan con `minify | fingerprint` en `baseof.html`. Cada vista inyecta únicamente su propio `<vista>.css` y `<vista>.js`.
- **Partials compartidos con caché (`partialCached`):**
  - `layouts/partials/catalogItems.html`: recorre `content/novelas` una sola vez por build (clave `"novelas-catalog"`) y devuelve `coversBaseURL`, `items` ordenados alfabéticamente, `itemsById`, listas únicas de `demografias` y `generos`, `hasAdultContent`, `hasFinishedContent` y `totalPublishedVolumes`.
  - `layouts/partials/latestReleases.html`: resuelve los 2 últimos lanzamientos desde `data/latest-releases.json` (generado por `scripts/latest-releases.js` desde el historial de Git) con respaldo en `fechaActualizacion` descendente (clave `"latest-releases"`), incluyendo `finalizada` y `contenidoAdulto`.

### Configuración en `hugo.toml`

- `baseURL = 'https://saosoragrimoire.com'` (Cloudflare Pages).
- `defaultContentLanguage = 'es'`, `locale = 'es'` (no usar `languageCode`, obsoleto en Hugo ≥ 0.158), `enableEmoji = true` y `disableKinds = ['taxonomy', 'term']` (el catálogo filtra por campos personalizados sin taxonomías nativas).
- `[params]`: `description`, `author`, `xHandle`, `xURL`, `youtubeURL`, `patreonURL`, `paypalURL`, `kofiURL`, `coversBaseURL` (`https://img.saosoragrimoire.com`, bucket público en Cloudflare R2), `contactEmail`.

---

## 4. Subsistemas Técnicos

### A. Sistema de Temas (`assets/js/theme.js`)

- Temas disponibles: **`dark`** y **`light`**.
- **Primera carga:** si `localStorage.getItem('themePreference')` no existe o es inválido, detecta `prefers-color-scheme: dark` y persiste `'dark'` o `'light'` en `localStorage`.
- **Sincronización DOM:** actualiza `data-theme="dark|light"` en `<html>`, `<meta name="color-scheme">` y `<meta name="theme-color">`, emite el evento `themechange` (`detail.theme`) y escucha `storage` para sincronizar pestañas.
- **API global:** `window.themeController` expone `getTheme()`, `setTheme(theme)` y `toggleTheme()`.

### B. Navegación Responsiva y Popover API (`assets/js/main.js`)

- Un único `<nav aria-label="Principal">` (`#navMenu`) atiende escritorio y móvil con punto de corte `(min-width: 44rem)`.
- En `< 44rem`, `#navMenu` usa `popover="auto"` controlado por `#menuButton`; en `>= 44rem`, `main.js` cierra el menú si estaba abierto y retira el atributo con `removeAttribute('popover')`.
- **Regla crítica del polyfill:** nunca acceder a la propiedad JS `.popover`; usar exclusivamente `setAttribute('popover', 'auto')` / `removeAttribute('popover')`. Cuando falta `Object.hasOwn(HTMLElement.prototype, 'popover')`, `main.js` carga dinámicamente `@oddbird/popover-polyfill` desde `unpkg`.

### C. Scroll UI y "Volver arriba" (`assets/js/main.js`)

- Listener `scroll` pasivo con throttling por `requestAnimationFrame`: activa `.isScrolled` en `#siteHeader` (`scrollY > 12`) y `.isVisible` en `#backToTop` (`scrollY > 280`).
- Si `#backToTop` pierde visibilidad mientras conserva el foco de teclado, traslada el foco a `#mainContent` con `{ preventScroll: true }`.

### D. Sprites SVG (`static/img/svg/`)

- Todo icono nuevo se define dentro de `<defs><symbol viewBox="...">` usando `currentColor` en `fill` o `stroke`.
- `main.svg` contiene solo iconos globales del layout y redes (`iconMenu`, `iconClose`, `iconTheme*`, `iconArrowUp`, `iconSocial*`). Cada vista con iconos propios usa su sprite dedicado (`404.svg`, `comisiones.svg`, `donaciones.svg`, `home.svg`, `novela.svg`, `novelas.svg`, `ranking.svg`) o compartido en el caso de las páginas legales (`legal.svg`).

### E. View Transitions API, `@container` y `tdewolff/minify`

- `<link rel="expect" href="#mainContent" blocking="render" />` en `baseof.html` estabiliza el snapshot antes del cambio de vista.
- **Trampa conocida del minificador CSS de Hugo (`tdewolff`):** convierte a minúsculas los nombres dentro de `::view-transition-*(...)`, pero preserva mayúsculas en la propiedad `view-transition-name:`. Dado que la coincidencia es sensible a mayúsculas, todo `view-transition-name` referenciado por `::view-transition-*()` debe ir en minúsculas sin camelCase (como `header` en `.siteHeader` o `novelcover-<id>` en portadas principales de novela, nunca en volúmenes). Los nombres de contenedores en `container:` / `@container` (`commissionsSection`, `donationsSection`, `errorPage`, `homeSection`, `legalSection`, `novelPage`, `novelSection`, `catalogPage`, `rankingPage`) sí conservan su capitalización tras minificar; un elemento con `container-type` solo puede consultarse desde sus descendientes.

### F. Fichas de Novelas, Portadas y Modal (`layouts/novelas/single.html` + `assets/js/novel.js`)

- **Esquema YAML (`content/novelas/*.md` y `archetypes/novelas.md`):**
  - Campos principales: `title`, `description`, `id` (3 dígitos `"001"`–`"999"`, uso interno, no se muestra en UI), `nombreJapones` / `nombreCoreano` / `nombreChino` (según origen de la obra), `nombreIngles`, `autor`, `ilustrador`, `demografia`, `generos`, `portada` (ruta corta `<grupo>/<archivo>` sin `id` ni extensión, ej. `"every-translation/v01"`), `estado` (opcional, `"finalizado"` para obras completadas: muestra badge `Finalizada` en cabecera/tarjetas y `Estado: Finalizado` en información de la obra), `sinTraduccion` (booleano opcional para obras originales en español: oculta `.scanGroupTitle`, subtítulo de grupo y los créditos de traducción en el modal y portada), `contenidoAdulto` (booleano opcional), `relacionadas` (lista opcional de `id` de 3 dígitos de obras del mismo universo), `nota` (Markdown opcional), `sinopsis` (Markdown multilínea) y `descargas`. Cuando los nombres alternativos (`nombreJapones`, `nombreCoreano`, `nombreChino`, `nombreIngles`) están vacíos, `single.html` muestra un único campo `Nombre` con `.Title`.
  - Cada grupo en `descargas` define `grupo`, `slugGrupo` opcional y `volumenes`. Por defecto `slugGrupo` se deriva de `grupo` con `urlize` colapsando guiones; debe indicarse `slugGrupo` explícito en `kebab-case` ASCII cuando el nombre visible difiera de la carpeta real en R2 o contenga caracteres especiales (`&`, apóstrofos, tildes).
  - Cada volumen define `numero` (entero o decimal), `estado` (`"publicado"` | `"no publicado"`), `fechaActualizacion` (`YYYY-MM-DD`), `creditos` (`traductor`, `grupo` heredable del grupo padre si se omite, `maquetador`), `mediafire`, o `patreon` (URL directa a la publicación cuando es exclusivo).
  - Claves opcionales de variante y portada por volumen: `sufijoPortada` (ej. `"-ex"`, `"-plus2"`), `archivoPortada` (nombre base completo sin extensión; sustituye `numero` + `sufijoPortada`), `variante` (alias de respaldo `etiqueta`; los valores con prefijo `+` se adjuntan al número y el resto se muestra como badge) y `orden` (decimal para desempatar variantes con el mismo `numero`).
- **Resolución de portadas en R2 (`coversBaseURL`):**
  - Portada principal: `<coversBaseURL>/<id>/<portada>.avif` con fallback `.jpg`, acompañada de `<link rel="preconnect">` y `<link rel="preload" as="image" type="image/avif" fetchpriority="high">` en `head`.
  - Portada de volumen: `<coversBaseURL>/<id>/<grupoSlug>/<archivo>.avif` con fallback `.jpg`. Sin `archivoPortada`, la parte entera de `numero` se rellena a 2 dígitos conservando decimales (`1` → `v01`, `5.5` → `v05.5`) y se concatena `sufijoPortada`.
- **Comportamiento en cliente (`single.html` + `assets/js/novel.js`):**
  - **Sinopsis:** un `<script>` inline justo después de `.novelSynopsis` mide `scrollHeight` de forma síncrona antes de cerrar `#mainContent` para marcar `.isCollapsible` / `.isReady` sin salto de renderizado; `novel.js` gestiona el toggle y recalcula con `ResizeObserver` y `document.fonts?.ready`.
  - **Ordenamiento de volúmenes:** Hugo preordena por `sortKey` (`float(orden)` si existe o `float(numero)`) y expone `data-volume-order`. `#sortVolumesButton` invierte los nodos DOM existentes usando `moveBefore` (respaldo `append()`) y anuncia el estado en `#sortStatus`.
  - **Modal `<dialog id="downloadModal">`:** `openDownloadModal()` lee los atributos `data-*` de `.volumeTrigger` (título base, variante, `patreon`, `mediafire`, créditos y fecha), alternando entre el botón de MediaFire y el enlace único a Patreon; usa `closedby="any"` con respaldo `pointerdown`/`pointerup`.
  - **Series relacionadas:** Hugo resuelve `relacionadas` contra `catalogItems.html` (`itemsById`) y `novel.js` controla botones anterior/siguiente, marcadores dinámicos y sincronización por `scrollend` / `ResizeObserver`.

### G. Portada (`layouts/index.html` + `assets/js/home.js`)

- **Últimos lanzamientos:** muestra los primeros 2 ítems de `latestReleases.html` junto con sus badges `Finalizada` y `+18` cuando corresponden; `scripts/latest-releases.js` inspecciona `git log` sobre `content/novelas/*.md` para detectar los 2 volúmenes publicados más recientemente afectados (incluyendo pasos de `no publicado` o `patreon` a `mediafire`, ignorando cambios a `slugGrupo` o metadatos fuera de volúmenes) y guarda sus claves y `commitDate` en `data/latest-releases.json`.
- **Novelas destacadas:** cruza `hugo.Data.ranking.periods.days7` (`views > 0`) contra `itemsById` de `catalogItems.html`; si `data/ranking.json` no existe o hay menos de 3 obras válidas, usa `$featuredFallbackIds` (`slice "047" "076" "085"`).
- **Fachada de YouTube (`assets/js/home.js`):** en HTML estático `.videoTrigger` es un enlace a `youtu.be`. `home.js` lo convierte progresivamente en `<button>`, inyecta `<link rel="preconnect" href="https://www.youtube-nocookie.com">` en `pointerdown`/`focusin` y al activarse reemplaza la fachada por el `<iframe>` de `youtube-nocookie.com` transfiriendo el foco al reproductor.

### H. Catálogo (`/novelas/`: `layouts/novelas/list.html` + `list.json` + `assets/js/novelas.js`)

- Hugo renderiza por SSR los primeros `20` ítems (`$pageSize`) de `catalogItems.html` y genera `/novelas/index.json` mediante `layouts/novelas/list.json`.
- `novelas.js` carga el índice JSON bajo demanda al interactuar con la búsqueda (`title`, `nombreJapones`, `nombreCoreano`, `nombreChino` y `nombreIngles`, normalizando tildes/diacríticos), filtros combinados (`demografia`, `generos` con coincidencia total, `finalizada`, `contenidoAdulto`, y `disponibilidad` intercambiable entre `descargaLibre` y `patreon` según si la obra tiene al menos un volumen publicado de ese tipo), ordenamiento (`titleAsc`, `titleDesc`, `recentDesc`, `volumesDesc`) y paginación en cliente.

### I. Ranking y Automatización (`.github/workflows/update-ranking.yml` + `scripts/fetch-ranking.js`)

- El workflow `update-ranking.yml` se ejecuta diariamente a medianoche UTC (o manualmente por `workflow_dispatch`) y corre `node scripts/fetch-ranking.js` usando los secretos `CLOUDFLARE_ANALYTICS_TOKEN` y `CLOUDFLARE_ACCOUNT_ID`.
- `fetch-ranking.js` mapea las rutas válidas desde `content/novelas/*.md`, consulta `rumPageloadEventsAdaptiveGroups` vía GraphQL en Cloudflare para ventanas de `7`, `21` y `30` días, agrega vistas por `novelId`, calcula porcentajes y actualiza `data/ranking.json` solo si cambian los datos de `periods`.
- `layouts/ranking/list.html` incrusta `hugo.Data.ranking` y los metadatos del catálogo en dos `<script type="application/json">`; `assets/js/ranking.js` renderiza el cambio de periodo (`days7`/`days21`/`days30`), límite (`top10`/`all`) y paginación (`19` ítems en página 1, `20` en páginas siguientes).

### J. Comisiones (`/comisiones/`: `layouts/comisiones/list.html`)

- Página estática generada desde `content/comisiones/_index.md` con `assets/css/comisiones.css` y `static/img/svg/comisiones.svg`, sin JavaScript específico de vista.
- Define en plantilla los tres planes del servicio vinculados a sus medios animados en `static/img/gif/` (`comisiones-200`, `comisiones-300`, `comisiones-400` en `.avif` animado vía `<picture>` con respaldo `.gif`) y lee `xURL`, `xHandle` y `patreonURL` desde `site.Params`.

### K. Donaciones (`/donaciones/`: `layouts/donaciones/list.html` + `assets/js/donaciones.js`)

- Página generada desde `content/donaciones/_index.md` con `assets/css/donaciones.css`, `static/img/svg/donaciones.svg` y `assets/js/donaciones.js` (`defer`).
- Lee `kofiURL` desde `site.Params` para el bloque de aporte único vinculado al medio animado `donaciones` en `static/img/gif/` (`.avif` vía `<picture>` con respaldo `.gif`), y define en plantilla los planes mensuales de Patreon (`Básico` y `Élite`).
- En HTML estático el disparador `#kofiModalTrigger` es un enlace a `kofiURL`; `donaciones.js` lo convierte progresivamente en `<button>`, añade `<link rel="preconnect" href="https://ko-fi.com">` en `pointerdown`/`focusin` y al activarse abre `<dialog id="kofiModal">` (`closedby="any"` con respaldo `pointerdown`/`pointerup`) e inyecta el `<iframe>` oficial (`?hidefeed=true&widget=true&embed=true`) bajo demanda dentro de `.kofiFrameWrap` (`color-scheme: only light`).
- Renderiza el historial desde `historialDonaciones` en el front matter de `content/donaciones/_index.md` (cada entrada acepta `monto`, `fecha` en `YYYY-MM-DD` y `mensaje` opcional).

### L. Páginas Legales (`/dmca/` y `/privacidad/`: `layouts/dmca/list.html` y `layouts/privacidad/list.html`)

- Páginas estáticas generadas desde `content/dmca/_index.md` y `content/privacidad/_index.md` que comparten `assets/css/legal.css` y `static/img/svg/legal.svg`, sin JavaScript específico de vista.
- Ambas leen `fechaActualizacion` (`YYYY-MM-DD`) desde su front matter y `contactEmail` desde `site.Params`; `/privacidad/` también consume `xURL`, `xHandle`, `youtubeURL`, `patreonURL`, `kofiURL` y `paypalURL` de `site.Params`.

### M. Página 404 (`layouts/404.html` + `assets/js/404.js`)

- Cuando `.Kind` es `"404"`, `layouts/_default/baseof.html` asigna el título `"Página no encontrada | Saosora Grimoire"`, emite `<meta name="robots" content="noindex, nofollow" />` y omite `<link rel="canonical">`.
- `layouts/404.html` carga `assets/css/404.css`, referencia iconos de `static/img/svg/404.svg` y ejecuta `assets/js/404.js` (`defer`).
- `404.js` revela `#errorPathCard` mostrando `pathname + search` de forma segura vía `textContent`, y habilita `#errorBackButton` (`window.history.back()`) únicamente cuando `window.history.length > 1` y `document.referrer` pertenece al mismo origen.

### N. Sobre mí (`/sobre-mi/`: `layouts/sobre-mi/list.html`)

- Página estática generada desde `content/sobre-mi/_index.md` con `assets/css/sobre-mi.css`, sin JavaScript específico de vista ni sprites propios.
- La plantilla fija el único `<h1>` de la página con `.Title` (y `.Description` opcional en cabecera) y renderiza el cuerpo Markdown libre mediante `{{ .Content }}` para facilitar su edición desde un panel de administración (admitiendo subtítulos `h2`–`h6`, negritas, cursivas, enlaces, emojis Unicode y shortcodes vía `enableEmoji = true`, listas, citas, código, tablas e imágenes).
- Se enlaza desde la navegación principal y el footer (`$navItems` en `baseof.html`) y desde el botón dentro de la tarjeta `Perfil` en `layouts/index.html`.

---

## 5. Comandos de Desarrollo y Compilación

- **Servidor local (Windows PowerShell, actualizando últimos lanzamientos):**
  ```powershell
  node scripts/latest-releases.js; hugo server --gc --minify --cleanDestinationDir
  ```
- **Compilación de producción (Windows PowerShell, actualizando últimos lanzamientos):**
  ```powershell
  node scripts/latest-releases.js; hugo --gc --minify --cleanDestinationDir
  ```
- `/public/` y `/resources/` están ignorados en `.gitignore`.
