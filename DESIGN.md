# DESIGN.md — Sistema de Diseño

Documentación completa del lenguaje visual, tokens de `:root`, clases reutilizables y reglas de movimiento del proyecto **Saosora Grimoire**. Contiene todas las variables definidas en `assets/css/main.css` para que cualquier agente o desarrollador pueda construir nuevas vistas sin necesidad de inspeccionar el archivo CSS original.

---

## 1. Filosofía Estética y Principios

- **Apple Liquid Glass contenido y auténtico:** superficies translúcidas con desenfoque controlado (`18px`), saturación (`180%`), borde exterior sutil y reflejo especular superior (`inset 0 1px 0`).
- **Diseño humano y sobrio:** evitar estética artificial ("hecha con IA"). Sin degradados neón, sombras exageradas, brillos decorativos ni animaciones gratuitas.
- **Paleta basada en azul accesible:** azul clásico en claro (`#0066cc`) y azul luminoso en oscuro (`#4da3ff`), cumpliendo WCAG AA en ambos modos (≥ 4.5:1 texto normal, ≥ 3:1 iconos y bordes).
- **Movimiento con propósito (`emil-design-eng` + `apple-design`):**
  - Duraciones de UI `< 300ms` usando `--easeOut` (`cubic-bezier(0.23, 1, 0.32, 1)`).
  - Feedback inmediato al pulsar (`:active { transform: scale(0.97) }`).
  - Prohibido usar `transition: all` y prohibido animar desde `scale(0)`.
  - Animar únicamente propiedades de compositor (`transform`, `opacity`, `filter`).
  - Estados `:hover` envueltos en `@media (hover: hover) and (pointer: fine)` para evitar falsos hover en táctil.
  - Áreas interactivas ampliadas a `2.75rem` en `@media (pointer: coarse)`.
  - Respeto estricto a `prefers-reduced-motion`, `prefers-reduced-transparency`, `prefers-contrast: more` y `forced-colors: active`.

---

## 2. Arquitectura CSS (`@layer`)

Orden de cascada declarado en la primera línea de `assets/css/main.css`:

```css
@layer reset, tokens, base, layout, components, utilities;
```

Los estilos específicos de nuevas páginas (`{{ block "css" . }}{{ end }}`, como `assets/css/home.css`) reutilizan directamente cualquier token de `:root` y deben ubicarse en `@layer components` o `@layer utilities` sin conflictos de especificidad.

---

## 3. Catálogo Completo de Variables en `:root`

Todas las variables siguen `camelCase`. Los tokens de color emplean `light-dark(var(--...Light), var(--...Dark))` respaldados por primitivas separadas para permitir composiciones o degradados futuros.

### A. Colores de acento

| Variable | Valor en claro (`light`) | Valor en oscuro (`dark`) | Uso |
| --- | --- | --- | --- |
| `--colorAccentLight` | `#0066cc` | — | Primitiva de acento claro |
| `--colorAccentDark` | — | `#4da3ff` | Primitiva de acento oscuro |
| `--colorAccent` | `#0066cc` | `#4da3ff` | Acento principal, enlaces, estado activo |
| `--colorAccentHoverLight` | `#0052a3` | — | Primitiva hover claro |
| `--colorAccentHoverDark` | — | `#70b7ff` | Primitiva hover oscuro |
| `--colorAccentHover` | `#0052a3` | `#70b7ff` | Estado hover de botones/enlaces de acento |
| `--colorAccentActiveLight` | `#004080` | — | Primitiva active claro |
| `--colorAccentActiveDark` | — | `#2e8ef5` | Primitiva active oscuro |
| `--colorAccentActive` | `#004080` | `#2e8ef5` | Estado pulsado de botones/enlaces de acento |
| `--colorAccentSoftLight` | `rgb(0 102 204 / 0.1)` | — | Primitiva tinte suave claro |
| `--colorAccentSoftDark` | — | `rgb(77 163 255 / 0.15)` | Primitiva tinte suave oscuro |
| `--colorAccentSoft` | `rgb(0 102 204 / 0.1)` | `rgb(77 163 255 / 0.15)` | Fondos de pills activas, selección de texto, badges |
| `--colorAccentBorderLight` | `rgb(0 102 204 / 0.25)` | — | Primitiva borde acento claro |
| `--colorAccentBorderDark` | — | `rgb(77 163 255 / 0.32)` | Primitiva borde acento oscuro |
| `--colorAccentBorder` | `rgb(0 102 204 / 0.25)` | `rgb(77 163 255 / 0.32)` | Borde sutil en elementos seleccionados o de foco |
| `--colorOnAccentLight` | `#ffffff` | — | Primitiva texto sobre acento claro |
| `--colorOnAccentDark` | — | `#061324` | Primitiva texto sobre acento oscuro |
| `--colorOnAccent` | `#ffffff` | `#061324` | Texto/iconos sobre fondo `--colorAccent` |

### B. Colores semánticos de estado

| Variable | Claro | Oscuro | Uso |
| --- | --- | --- | --- |
| `--colorSuccess` | `#15803d` | `#4ade80` | Estados completados, disponible, correcto |
| `--colorWarning` | `#b45309` | `#fbbf24` | Avisos, pausas o estados intermedios |
| `--colorDanger` | `#b91c1c` | `#f87171` | Errores, advertencias críticas o acciones destructivas |

### C. Superficies, fondos y bordes

| Variable | Claro | Oscuro | Uso |
| --- | --- | --- | --- |
| `--bgCanvasLight` | `#f5f5f7` | — | Primitiva lienzo claro |
| `--bgCanvasDark` | — | `#0b0d11` | Primitiva lienzo oscuro |
| `--bgCanvas` | `#f5f5f7` | `#0b0d11` | Fondo principal del `<body>` |
| `--bgSurfaceLight` | `#ffffff` | — | Primitiva superficie clara |
| `--bgSurfaceDark` | — | `#14171f` | Primitiva superficie oscura |
| `--bgSurface` | `#ffffff` | `#14171f` | Tarjetas estándar, secciones, footer |
| `--bgElevatedLight` | `#ffffff` | — | Primitiva elevada clara |
| `--bgElevatedDark` | — | `#1c202b` | Primitiva elevada oscura |
| `--bgElevated` | `#ffffff` | `#1c202b` | Superficies elevadas, modales, respaldo sin transparencia |
| `--bgSubtleLight` | `#e9e9ee` | — | Primitiva sutil clara |
| `--bgSubtleDark` | — | `#222734` | Primitiva sutil oscura |
| `--bgSubtle` | `#e9e9ee` | `#222734` | Contenedores secundarios, tags, chips neutros |
| `--bgHoverLight` | `rgb(15 23 42 / 0.055)` | — | Primitiva hover claro |
| `--bgHoverDark` | — | `rgb(255 255 255 / 0.08)` | Primitiva hover oscuro |
| `--bgHover` | `rgb(15 23 42 / 0.055)` | `rgb(255 255 255 / 0.08)` | Hover sobre enlaces y botones fantasma |
| `--bgActiveLight` | `rgb(15 23 42 / 0.095)` | — | Primitiva active claro |
| `--bgActiveDark` | — | `rgb(255 255 255 / 0.13)` | Primitiva active oscuro |
| `--bgActive` | `rgb(15 23 42 / 0.095)` | `rgb(255 255 255 / 0.13)` | Fondo en estado pulsado |
| `--bgScrimLight` | `rgb(15 23 42 / 0.22)` | — | Primitiva scrim claro |
| `--bgScrimDark` | — | `rgb(0 0 0 / 0.54)` | Primitiva scrim oscuro |
| `--bgScrim` | `rgb(15 23 42 / 0.22)` | `rgb(0 0 0 / 0.54)` | Telón de fondo para modales o diálogos |
| `--borderSubtle` | `rgb(15 23 42 / 0.08)` | `rgb(255 255 255 / 0.09)` | Divisores suaves y bordes de tarjetas |
| `--borderDefault` | `rgb(15 23 42 / 0.14)` | `rgb(255 255 255 / 0.15)` | Inputs, botones secundarios, controles |
| `--borderStrong` | `rgb(15 23 42 / 0.24)` | `rgb(255 255 255 / 0.24)` | Bordes enfatizados y alto contraste |

### D. Efecto Cristal Líquido (Liquid Glass)

| Variable | Claro | Oscuro | Uso |
| --- | --- | --- | --- |
| `--glassBlur` | `18px` | `18px` | Desenfoque de `backdrop-filter` (`0px` si `prefers-reduced-transparency: reduce`) |
| `--glassSaturate` | `180%` | `180%` | Saturación de cristal (`100%` si `prefers-reduced-transparency: reduce`) |
| `--glassBgLight` | `rgb(255 255 255 / 0.72)` | — | Primitiva cristal estándar claro |
| `--glassBgDark` | — | `rgb(22 25 34 / 0.72)` | Primitiva cristal estándar oscuro |
| `--glassBg` | `rgb(255 255 255 / 0.72)` | `rgb(22 25 34 / 0.72)` | Fondo cristal estándar (navbar en reposo, `.glassSurface`, `.glassPill`) |
| `--glassBgStrongLight` | `rgb(255 255 255 / 0.86)` | — | Primitiva cristal denso claro |
| `--glassBgStrongDark` | — | `rgb(24 28 38 / 0.86)` | Primitiva cristal denso oscuro |
| `--glassBgStrong` | `rgb(255 255 255 / 0.86)` | `rgb(24 28 38 / 0.86)` | Cristal reforzado (navbar con scroll, menú móvil popover, hover de botones flotantes) |
| `--glassBorder` | `rgb(255 255 255 / 0.72)` | `rgb(255 255 255 / 0.14)` | Borde interior luminoso opcional |
| `--glassOuterBorder` | `rgb(15 23 42 / 0.09)` | `rgb(255 255 255 / 0.1)` | Borde exterior fino de separación |
| `--glassHighlight` | `inset 0 1px 0 rgb(255 255 255 / 0.9)` | `inset 0 1px 0 rgb(255 255 255 / 0.14)` | Reflejo especular superior del cristal |

> En `@media (prefers-reduced-transparency: reduce)`, `--glassBg` y `--glassBgStrong` pasan automáticamente a `var(--bgElevated)` con `--glassBlur: 0px` y `--glassSaturate: 100%`. En `@media (prefers-contrast: more)` se refuerzan además los bordes a `--borderStrong`.

### E. Jerarquía de texto

| Variable | Claro | Oscuro | Uso |
| --- | --- | --- | --- |
| `--textPrimary` | `#111318` | `#f3f5f8` | Títulos, cuerpo principal, texto de controles activos |
| `--textSecondary` | `#4b5262` | `#a8b0c0` | Subtítulos, descripciones, enlaces en reposo |
| `--textTertiary` | `#677084` | `#7e8799` | Metadatos, encabezados de sección del footer, copyright |
| `--textInverse` | `#ffffff` | `#111318` | Texto invertido |
| `--textLink` | `var(--colorAccent)` | `var(--colorAccent)` | Enlaces dentro de texto corrido |

### F. Sombras y elevación

| Variable | Valor (`light-dark(...)`) | Uso |
| --- | --- | --- |
| `--shadowXs` | Claro: `0 1px 2px rgb(15 23 42 / 0.05)` / Oscuro: `0 1px 2px rgb(0 0 0 / 0.35)` | Iconos de marca, botones pequeños |
| `--shadowSm` | Claro: `0 2px 8px rgb(15 23 42 / 0.06)` / Oscuro: `0 2px 10px rgb(0 0 0 / 0.4)` | Tarjetas estándar en reposo |
| `--shadowMd` | Claro: `0 8px 24px rgb(15 23 42 / 0.08)` / Oscuro: `0 10px 28px rgb(0 0 0 / 0.48)` | Tarjetas destacadas, skip link, elevación media |
| `--shadowLg` | Claro: `0 18px 42px rgb(15 23 42 / 0.12)` / Oscuro: `0 20px 48px rgb(0 0 0 / 0.58)` | Panel móvil desplegable, diálogos y portadas destacadas |
| `--shadowGlass` | Claro: `0 6px 24px rgb(15 23 42 / 0.07)` / Oscuro: `0 10px 28px rgb(0 0 0 / 0.44)` | Controles de cristal líquido en reposo |
| `--shadowFloating` | Claro: `0 12px 32px rgb(15 23 42 / 0.12)` / Oscuro: `0 14px 36px rgb(0 0 0 / 0.56)` | Navbar flotante al hacer scroll |

### G. Tipografía y escala óptica

Fuentes variables autoalojadas en `static/fonts/` (WOFF2 con `font-display: swap` y subconjuntos `latin` + `latin-ext` para tildes en español y macrones en romaji), combinadas con `font-optical-sizing: auto` y `font-size-adjust: from-font` para evitar saltos de diseño al intercambiar con las fuentes de respaldo.

| Variable | Valor | Uso |
| --- | --- | --- |
| `--fontSans` | `"Inter", system-ui, sans-serif` | Cuerpo de texto e interfaz |
| `--fontDisplay` | `"Inter", system-ui, sans-serif` | Encabezados (`h1`–`h4`) |
| `--fontMono` | `"Geist Mono", ui-monospace, monospace` | Código, metadatos técnicos o ISBN/versión |
| `--textXs` | `0.75rem` | Etiquetas uppercase, copyright (`12px`) |
| `--textSm` | `0.875rem` | Enlaces de navegación, descripciones compactas (`14px`) |
| `--textBase` | `1rem` | Texto base de lectura (`16px`) |
| `--textLg` | `1.125rem` | Entradillas o destacados (`18px`) |
| `--textXl` | `clamp(1.25rem, 1.15rem + 0.5vw, 1.5rem)` | Títulos de tarjeta / `h3` |
| `--text2xl` | `clamp(1.5rem, 1.3rem + 1vw, 2.125rem)` | Títulos de sección / `h2` |
| `--text3xl` | `clamp(2rem, 1.6rem + 1.8vw, 3rem)` | Título principal / `h1` |
| `--leadingTight` | `1.12` | Encabezados grandes |
| `--leadingSnug` | `1.3` | Subtítulos y tarjetas |
| `--leadingNormal` | `1.55` | Cuerpo general |
| `--leadingRelaxed` | `1.7` | Sinopsis o lectura prolongada |
| `--trackingDisplay` | `-0.025em` | Títulos display (`--text3xl`) |
| `--trackingHeading` | `-0.015em` | Encabezados generales |
| `--trackingBody` | `0em` | Texto corrido |
| `--trackingUi` | `0.005em` | Botones y enlaces UI |
| `--trackingLabel` | `0.04em` | Etiquetas pequeñas en mayúsculas |

### H. Radios

| Variable | Valor | Uso |
| --- | --- | --- |
| `--radiusXs` | `0.375rem` | Enlaces de texto, badges pequeños (`6px`) |
| `--radiusSm` | `0.625rem` | Elementos compactos (`10px`) |
| `--radiusMd` | `0.875rem` | Botones de lista móvil, miniaturas (`14px`) |
| `--radiusLg` | `1.25rem` | Tarjetas de novelas, bloques principales (`20px`) |
| `--radiusXl` | `1.75rem` | Paneles flotantes amplios (`28px`) |
| `--radiusFull` | `9999px` | Cápsulas, navbar, botones de icono circulares |

> Donde el navegador soporte `corner-shape: squircle`, las superficies `.glassSurface`, `.brandIcon`, `.footerLogoIcon` y `.navList` (móvil) aplican suavizado tipo *squircle* progresivamente.

### I. Espaciados

| Variable | Valor | Equivalencia aproximada (base `16px`) |
| --- | --- | --- |
| `--space1` | `0.25rem` | `4px` |
| `--space2` | `0.5rem` | `8px` |
| `--space3` | `0.75rem` | `12px` |
| `--space4` | `1rem` | `16px` |
| `--space5` | `1.5rem` | `24px` |
| `--space6` | `2rem` | `32px` |
| `--space7` | `3rem` | `48px` |
| `--space8` | `4rem` | `64px` |
| `--space9` | `6rem` | `96px` |

### J. Estructura y layout

| Variable | Valor | Uso |
| --- | --- | --- |
| `--containerMax` | `75rem` | Ancho máximo del contenedor principal (`1200px`) |
| `--containerNarrow` | `52rem` | Contenedor estrecho para páginas legales o formularios (`832px`) |
| `--proseMax` | `65ch` | Medida óptima de lectura para párrafos |
| `--gutter` | `clamp(1rem, 3vw, 2rem)` | Margen lateral fluido de página |
| `--navHeight` | `3.5rem` | Altura mínima de la navbar flotante |
| `--navOffset` | `clamp(0.625rem, 1.5vw, 1rem)` | Separación superior de la navbar respecto al borde del viewport |
| `--navClearance` | `calc(var(--navHeight) + var(--navOffset) * 2 + var(--space4))` | Compensación superior de `<main>` y `scroll-padding-top` |
| `--zFloating` | `90` | Botón flotante "Volver arriba" |
| `--zHeader` | `100` | Navbar flotante fija |
| `--zPopover` | `200` | Capas emergentes y skip link |

### K. Movimiento y curvas

| Variable | Valor | Uso |
| --- | --- | --- |
| `--easeOut` | `cubic-bezier(0.23, 1, 0.32, 1)` | Entradas, salidas, hover, popover y View Transitions |
| `--easeInOut` | `cubic-bezier(0.77, 0, 0.175, 1)` | Desplazamientos continuos dentro de pantalla |
| `--easeDrawer` | `cubic-bezier(0.32, 0.72, 0, 1)` | Paneles o cajones laterales estilo iOS |
| `--durationPress` | `120ms` | Respuesta al pulsar (`:active`) |
| `--durationFast` | `180ms` | Hover, enlaces, botones de icono, popover móvil |
| `--durationNormal` | `240ms` | Transiciones estándar de tarjetas o paneles |
| `--durationSlow` | `350ms` | Transiciones de paneles grandes o cajones |

### L. Controles nativos del navegador

| Variable | Claro | Oscuro | Uso |
| --- | --- | --- | --- |
| `--scrollbarTrack` | `#e5e5ea` | `#171a22` | Pista de `scrollbar-color` |
| `--scrollbarThumb` | `#8e8e93` | `#636978` | Pulgar de `scrollbar-color` |

Además `:root` aplica `accent-color: var(--colorAccent)`, `scrollbar-color: var(--scrollbarThumb) var(--scrollbarTrack)` y `scrollbar-gutter: stable` (evita desplazamiento horizontal al bloquear el scroll raíz cuando se abren modales `<dialog>`).

---

## 4. Clases Utilitarias y Componentes Reutilizables

### Contenedores y tipografía
- `.containerLayout`: centra el bloque con ancho `min(100% - var(--gutter) * 2, var(--containerMax))`.
- `.textSecondary`: aplica `color: var(--textSecondary)`.
- `.textMuted`: aplica `color: var(--textTertiary)`.
- `.visuallyHidden`: oculta contenido visualmente manteniéndolo accesible a lectores de pantalla; se revela en `:focus-within` / `:active`.

### Superficies de cristal e interacción
- `.glassSurface`: tarjeta o contenedor translúcido con `--glassBg`, borde `--glassOuterBorder`, reflejo `--glassHighlight`, `--shadowGlass`, `backdrop-filter: blur(var(--glassBlur)) saturate(var(--glassSaturate))` y `corner-shape: squircle` progresivo.
- `.glassPill`: cápsula redondeada (`--radiusFull`) con el mismo material Liquid Glass (usada en la navbar y en `#backToTop`).
- `.pressable`: micro-interacción `:active { transform: scale(0.97) }` en `120ms var(--easeOut)` (respetando `prefers-reduced-motion`).
- `.iconButton` + `.iconSvg`: botón circular de icono (`2.5rem × 2.5rem`, `2.75rem` en táctil) con icono interior de `1.25rem`.

### Patrones de componentes existentes
- **Navbar flotante (`.siteHeader` / `.headerInner`):** cápsula flotante fija separada de los bordes (`--navOffset`, `--gutter`), con logo AVIF/JPG (`36×36`) a la izquierda y navegación (`/novelas/`, `/ranking/`, `/comisiones/`, `/donaciones/`) + control de tema a la derecha. Añade `.isScrolled` al pasar `12px` de scroll.
- **Menú móvil (`.navList[popover]` debajo de `44rem`):** panel flotante simétrico alineado a `--gutter` / `--containerMax`, anclado bajo `--headerBar` (`anchor(--headerBar bottom)` con fallback `calc(...)`), con filas de `3rem` de alto y punto indicador en `[aria-current="page"]`.
- **Footer (`.siteFooter` / `.footerGrid`):**
  - `>= 48rem`: 4 columnas (`1.5fr 1fr 1fr 1fr`), con logo AVIF/JPG (`44×44`) en `.footerBrand` y `.footerBottom` centrado.
  - `< 48rem` y `>= 30rem`: `.footerBrand` centrado arriba ocupando todo el ancho + 3 columnas centradas debajo (`Navegación`, `Legal`, `Redes`).
  - `< 30rem`: 1 columna totalmente centrada.
- **Botón "Volver arriba" (`.backToTop`):** cápsula circular fija en esquina inferior derecha que aparece con `.isVisible` tras `280px` de scroll.

### Patrones de portada (`assets/css/home.css`)
- **Hero centrado con trayectoria (`.homeHero` / `.heroStats`):** bloque principal centrado (`justify-items: center; text-align: center;`) compuesto por `.heroEyebrow` (pill de acento), `h1` con `--trackingDisplay`, descripción acotada a `--proseMax` y franja compacta `<dl class="heroStats glassSurface">` (`inline-grid` de 2 columnas con divisor `borderSubtle` desde `30rem`).
- **Botones de acción (`.homeButton`, `.homeButtonPrimary`, `.homeButtonSecondary`):** enlaces tipo cápsula (`--radiusFull`, `min-block-size: 2.75rem`) combinados con `.pressable`. La variante primaria emplea `--colorAccent` / `--colorOnAccent`; la secundaria usa superficie sólida `--bgSurface` con borde `--borderDefault` para no apilar superficies translúcidas sobre tarjetas.
- **Contenedor de portada estándar (`.coverFrame`):** proporción fija `aspect-ratio: 1 / 1.43` pensada para portadas de novelas ligeras (con `corner-shape: squircle` progresivo). En estado pendiente muestra fondo `--bgSubtle` y borde discontinuo `--borderDefault`.
- **Grillas por contenedor (`@container homeSection`) y `subgrid`:** `.homeSection` declara `container: homeSection / inline-size` para adaptar sus grillas hijas sin acoplarlas al viewport:
  - `.releasesGrid` (`.releaseCard`): 1 columna horizontal compacta en `< 44rem` y 2 columnas desde `44rem`.
  - `.novelsGrid` (`.novelCard`): tarjetas verticales con la portada (`1 / 1.43`) como elemento principal en todo ancho disponible (`1` columna en `< 28rem`, `2` columnas desde `28rem` y `3` columnas desde `38rem`), usando `grid-template-rows: subgrid` (`span 4`) desde `28rem` y truncado a 2 líneas en `.novelTitle` (`-webkit-line-clamp: 2` + `line-clamp: 2` + `overflow: hidden`). Incluye `.sectionActions` con los enlaces centrados a `/novelas/` y `/ranking/`.
  - `.supportGrid` (`.supportCard`): 2 columnas desde `44rem` con `subgrid` de 3 filas (`header`, descripción flexible `1fr`, `footer`) para alinear ambos botones al pie.
  - `.profileCard` (`.videoStage` / `.videoFacade` / `.profileContent`): tarjeta `--bgSurface` con columna interior centrada y acotada a `max-inline-size: 36rem` (`576px`) que sitúa arriba el reproductor façade de YouTube y debajo la descripción separada por `--borderSubtle`:
    - `.videoFacade`: contenedor `aspect-ratio: 16 / 9` con `overflow: clip`, `corner-shape: squircle` progresivo y capas multimedia en `position: absolute; inset: 0`. La miniatura (`.videoPoster`) aplica `object-fit: cover; object-position: center; transform: scale(1.01)` (`scale(1.025)` en hover bajo `prefers-reduced-motion: no-preference` y `hover: hover`) para recortar franjas negras de `sddefault`.
    - `.videoTrigger` + `.videoPlayBadge`: área interactiva completa (`inline-size: 100%; block-size: 100%`, `outline-offset: -3px`) con botón circular central de `3.5rem × 3.5rem` en `--glassBgStrong` (`backdrop-filter: blur(var(--glassBlur)) saturate(var(--glassSaturate))`), `--glassHighlight` y respuesta `:active { transform: scale(0.95) }`.
    - `.videoMetaBar`: barra inferior flexible con título del video y cápsula `.videoExternalLink` (`2.25rem` de alto; `2.75rem` en `@media (pointer: coarse)`).
    - `.profileContent`: chips monoespaciados `.profileTags` / `.profileTag` (`--colorAccentSoft`, `--colorAccentBorder`, `--colorAccent`), entradilla `.profileLead`, cuerpo `.profileBody` (`--proseMax`) y tokens inline `.profileCode` (`--bgSubtle`).
  - `.socialBanner`: contenedor `.glassSurface` que apila en móvil y pasa a disposición horizontal desde `44rem` para enlazar a la cuenta de X.

### Patrones de ficha de novela (`assets/css/novel.css`)
- **Cabecera de novela (`.novelPage` / `.novelHero`):** `.novelPage` declara `container: novelPage / inline-size`. En estrecho (`< 40rem`) centra la portada principal arriba (`min(100%, 14rem)`) y apila debajo `h1` (`.novelTitle`), autor/ilustrador (`.novelByline`) y sinopsis multilínea (`.novelSynopsis`, acotada a `--proseMax`). Desde `40rem` pasa a dos columnas (`minmax(14rem, 17rem) minmax(0, 1fr)`) con la portada fija a la izquierda (`aspect-ratio: 1 / 1.43`, `--radiusLg`, `--shadowLg`, `view-transition-name: novelcover-<id>`). El `id` numérico interno no se renderiza en la UI.
- **Sinopsis con límite de líneas y acordeón (`.novelSynopsis` / `.novelSynopsisContent` / `.novelSynopsisToggle`):** mantiene `--leadingRelaxed` (`1.7`) y un límite visual de `7` líneas (`--synopsisMaxLines: 7` en unidades `lh`). Cuando la sinopsis supera ese umbral, `.novelSynopsis.isCollapsible:not(.isExpanded) .novelSynopsisContent` recorta a `calc(var(--synopsisMaxLines) * 1lh)` con `overflow: clip` y aplica desvanecimiento inferior mediante `mask-image: linear-gradient(to top, transparent, black 2.25lh)`. El botón `#novelSynopsisToggle` (cápsula `--radiusFull` sobre `--bgSurface`, borde `--borderDefault`, sombra `--shadowXs`, `min-block-size: 2.5rem` y `2.75rem` en `@media (pointer: coarse)`, combinado con `.pressable`) alterna entre `"Leer más"` y `"Mostrar menos"` rotando `#iconChevronDown` (`180deg` en `--durationFast var(--easeOut)`). La transición de `block-size` hacia `auto` (`--durationNormal var(--easeOut)` con `interpolate-size: allow-keywords` y `contain: layout`) se activa únicamente tras interacción (`.isAnimated`), desactivándose en `@media (prefers-reduced-motion: reduce)` y adaptando el borde en `@media (forced-colors: active)`.
- **Nota editorial opcional (`.novelNote`):** tarjeta `--bgSurface` con borde izquierdo enfatizado (`3px solid var(--colorWarning)`), icono `#iconNote` en `--colorWarning` y contenido multilínea; solo se renderiza si existe `nota`.
- **Sección de descargas (`.downloadsSection` / `.scanGroup` / `.volumesGrid`):**
  - Botón de orden (`.sortToggleButton`): cápsula `--radiusFull` sobre `--bgSurface` (`min-block-size: 2.75rem`) con icono `#iconSortAsc` / `#iconSortDesc` en `--colorAccent`.
  - Subtítulo por grupo (`.scanGroupTitle`): siempre visible (incluso con un solo scan), acompañado de un indicador vertical de acento (`::before`, `0.25rem × 1.125rem`, `--colorAccent`) y divisor inferior `--borderSubtle`.
  - Grid de volúmenes (`.volumesGrid`): `2` columnas en móvil y `4` columnas desde `@container novelSection (inline-size >= 44rem)`.
  - Tarjetas de volumen (`.volumeCard` / `.volumeTrigger`): portada `1 / 1.43` y `.volumeCaption` debajo con `.volumeHeading` (`Vol. <numero>` en `tabular-nums`, sufijos `+`/`++` adjuntos y `.volumeVariantBadge` en `--bgSubtle` + `--borderDefault` + `--textSecondary` para variantes como `Ex`, `Parte 2 · ENG` o `CHJ · B&N`). Las entregas publicadas realzan su borde y número con `--colorAccentBorder` / `--colorAccent` al hacer hover (`hover: hover` y `pointer: fine`). Las entregas no publicadas (`.isUnpublished`, `disabled`) se diferencian mediante fondo `--bgCanvas`, borde discontinuo `--borderDefault`, portada y `.volumeHeading` atenuados (`opacity: 0.55`) y badge `.volumeStatusBadge` (`No publicado`) junto a la cabecera con color `--colorWarning` sobre tinte cálido `light-dark(rgb(180 83 9 / 0.12), rgb(251 191 36 / 0.16))`.
- **Información de la obra (`.novelDetails` / `.detailsGrid`):** contenedor `--bgSurface` adaptable por `@container novelSection` (`1` columna base, `2` desde `34rem` y `3` desde `52rem`), con autor, ilustrador, nombre en japonés, nombre en inglés, demografía y `.genreList` de `.genreTag` en píldora de acento (`--colorAccentSoft`, `--colorAccentBorder`, `--colorAccent`).
- **Modal nativa de descarga (`.downloadModal`):** `<dialog>` centrado (`29rem` máx., `--bgElevated`, `--shadowLg`, `corner-shape: squircle`), con `::backdrop` en `--bgScrim` + `blur(4px)` (`none` en `prefers-reduced-transparency: reduce`). Bloquea el scroll raíz con `:root:has(#downloadModal[open]) { overflow: hidden; }` sin salto lateral gracias a `scrollbar-gutter: stable` en `:root`, y contiene el scroll interno con `overscroll-behavior: contain`. Cuando el volumen posee variante no adjunta, `#downloadModalTitle` presenta `Volumen <numero>` junto a `.volumeVariantBadge.modalVariantBadge`. Anima entrada y salida (`opacity` + `scale(0.95) ↔ scale(1)`, `--durationNormal` entrada / `--durationFast` salida en `--easeOut`) mediante `@starting-style`, `transition-behavior: allow-discrete` y respaldo `[data-closing]`. Sus enlaces de descarga (Google Drive y MediaFire) comparten el mismo estilo paritario `.modalButton` (`--bgSurface`, borde `--borderDefault` e icono en `--colorAccent`).
