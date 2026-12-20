# DESIGN.md — Sistema de Diseño

Documentación del lenguaje visual, tokens de `:root`, materiales y patrones de componentes de **Saosora Grimoire**.

> **Regla de mantenimiento:** Este documento es la fuente de verdad visual y se escribe **siempre en presente**, describiendo únicamente el sistema de diseño actual. No incluyas historial de cambios, implementaciones antiguas, sintaxis de plantillas Hugo, lógica JS/DOM ni reglas copiadas de `.agents/skills/` (el entorno ya las carga en contexto). Toda arquitectura técnica o de código pertenece a [AGENTS.md](AGENTS.md).

---

## 1. Filosofía Estética y Principios

- **Apple Liquid Glass contenido y auténtico:** superficies translúcidas con desenfoque controlado (`18px`), saturación (`180%`), borde exterior sutil y reflejo especular superior (`inset 0 1px 0`).
- **Diseño humano y sobrio:** evitar estética artificial ("hecha con IA"); sin degradados neón, sombras exageradas, brillos decorativos ni animaciones gratuitas.
- **Paleta basada en azul accesible:** azul clásico en claro (`#0066cc`) y azul luminoso en oscuro (`#4da3ff`), cumpliendo WCAG AA en ambos modos (≥ 4.5:1 en texto normal, ≥ 3:1 en iconos y bordes).
- **Accesibilidad sensorial y de entrada:** adaptación automática a `prefers-reduced-motion`, `prefers-reduced-transparency`, `prefers-contrast: more`, `forced-colors: active`, `(hover: hover) and (pointer: fine)` y ampliación táctil en `(pointer: coarse)`.

---

## 2. Arquitectura CSS (`@layer`)

Orden de cascada declarado en `assets/css/main.css`:

```css
@layer reset, tokens, base, layout, components, utilities;
```

Las hojas específicas de cada vista reutilizan los tokens de `:root` y ubican sus reglas dentro de `@layer components` o `@layer utilities`.

---

## 3. Tokens Públicos en `:root`

Todas las variables siguen `camelCase`. Los tokens adaptativos emplean `light-dark(...)` sobre primitivas internas `*Light` / `*Dark`; las tablas siguientes documentan únicamente los **tokens públicos** consumidos por las vistas.

### A. Colores de acento

| Variable              | Claro (`light`)         | Oscuro (`dark`)          | Uso                                              |
| --------------------- | ----------------------- | ------------------------ | ------------------------------------------------ |
| `--colorAccent`       | `#0066cc`               | `#4da3ff`                | Acento principal, enlaces, estado activo         |
| `--colorAccentHover`  | `#0052a3`               | `#70b7ff`                | Hover de botones y enlaces de acento             |
| `--colorAccentActive` | `#004080`               | `#2e8ef5`                | Estado pulsado de botones/enlaces de acento      |
| `--colorAccentSoft`   | `rgb(0 102 204 / 0.1)`  | `rgb(77 163 255 / 0.15)` | Pills activas, selección de texto, badges        |
| `--colorAccentBorder` | `rgb(0 102 204 / 0.25)` | `rgb(77 163 255 / 0.32)` | Borde sutil en elementos seleccionados o de foco |
| `--colorOnAccent`     | `#ffffff`               | `#061324`                | Texto/iconos sobre fondo `--colorAccent`         |

### B. Colores semánticos de estado y Patreon

| Variable                | Claro                   | Oscuro                    | Uso                                                           |
| ----------------------- | ----------------------- | ------------------------- | ------------------------------------------------------------- |
| `--colorSuccess`        | `#15803d`               | `#4ade80`                 | Estados completados o disponibles y texto `Finalizada`        |
| `--colorSuccessSoft`    | `rgb(21 128 61 / 0.11)` | `rgb(74 222 128 / 0.16)`  | Fondo de badges `Finalizada`                                  |
| `--colorSuccessBorder`  | `rgb(21 128 61 / 0.32)` | `rgb(74 222 128 / 0.38)`  | Borde de badges `Finalizada`                                  |
| `--colorWarning`        | `#b45309`               | `#fbbf24`                 | Avisos, notas editoriales y entregas no publicadas            |
| `--colorDanger`         | `#b91c1c`               | `#f87171`                 | Errores, advertencias críticas y texto `+18`                  |
| `--colorDangerSoft`     | `rgb(185 28 28 / 0.11)` | `rgb(248 113 113 / 0.16)` | Fondo de badges `+18`                                         |
| `--colorDangerBorder`   | `rgb(185 28 28 / 0.32)` | `rgb(248 113 113 / 0.38)` | Borde de badges `+18`                                         |
| `--colorPatreon`        | `#c6202f`               | `#ff7a85`                 | Texto e icono en badges y notas de Patreon _(en `novel.css`, `comisiones.css` y `donaciones.css`)_ |
| `--colorPatreonSoft`    | `rgb(255 66 77 / 0.11)` | `rgb(255 92 102 / 0.16)`  | Fondo de badge, nota y botón de Patreon _(en `novel.css`, `comisiones.css` y `donaciones.css`)_    |
| `--colorPatreonHoverBg` | `rgb(255 66 77 / 0.17)` | `rgb(255 92 102 / 0.24)`  | Hover del botón de Patreon _(en `novel.css`, `comisiones.css` y `donaciones.css`)_                 |
| `--colorPatreonBorder`  | `rgb(198 32 47 / 0.32)` | `rgb(255 122 133 / 0.38)` | Borde de elementos de Patreon _(en `novel.css`, `comisiones.css` y `donaciones.css`)_              |

### C. Superficies, fondos y bordes

| Variable          | Claro                   | Oscuro                    | Uso                                                       |
| ----------------- | ----------------------- | ------------------------- | --------------------------------------------------------- |
| `--bgCanvas`      | `#f5f5f7`               | `#0b0d11`                 | Fondo principal de página                                 |
| `--bgSurface`     | `#ffffff`               | `#14171f`                 | Tarjetas estándar, secciones, footer                      |
| `--bgElevated`    | `#ffffff`               | `#1c202b`                 | Superficies elevadas, modales, respaldo sin transparencia |
| `--bgSubtle`      | `#e9e9ee`               | `#222734`                 | Contenedores secundarios, tags, chips neutros             |
| `--bgHover`       | `rgb(15 23 42 / 0.055)` | `rgb(255 255 255 / 0.08)` | Hover sobre enlaces y botones fantasma                    |
| `--bgActive`      | `rgb(15 23 42 / 0.095)` | `rgb(255 255 255 / 0.13)` | Fondo en estado pulsado                                   |
| `--bgScrim`       | `rgb(15 23 42 / 0.22)`  | `rgb(0 0 0 / 0.54)`       | Telón de fondo para modales y diálogos                    |
| `--borderSubtle`  | `rgb(15 23 42 / 0.08)`  | `rgb(255 255 255 / 0.09)` | Divisores suaves y bordes de tarjetas                     |
| `--borderDefault` | `rgb(15 23 42 / 0.14)`  | `rgb(255 255 255 / 0.15)` | Inputs, botones secundarios, controles                    |
| `--borderStrong`  | `rgb(15 23 42 / 0.24)`  | `rgb(255 255 255 / 0.24)` | Bordes enfatizados y alto contraste                       |

### D. Efecto Cristal Líquido (Liquid Glass)

| Variable             | Claro                                  | Oscuro                                  | Uso                                                                               |
| -------------------- | -------------------------------------- | --------------------------------------- | --------------------------------------------------------------------------------- |
| `--glassBlur`        | `18px`                                 | `18px`                                  | Desenfoque de `backdrop-filter` (`0px` si `prefers-reduced-transparency: reduce`) |
| `--glassSaturate`    | `180%`                                 | `180%`                                  | Saturación de cristal (`100%` si `prefers-reduced-transparency: reduce`)          |
| `--glassBg`          | `rgb(255 255 255 / 0.72)`              | `rgb(22 25 34 / 0.72)`                  | Cristal estándar (navbar en reposo, `.glassSurface`, `.glassPill`)                |
| `--glassBgStrong`    | `rgb(255 255 255 / 0.86)`              | `rgb(24 28 38 / 0.86)`                  | Cristal reforzado (navbar con scroll, menú móvil, hover flotante)                 |
| `--glassBorder`      | `rgb(255 255 255 / 0.72)`              | `rgb(255 255 255 / 0.14)`               | Borde interior luminoso opcional                                                  |
| `--glassOuterBorder` | `rgb(15 23 42 / 0.09)`                 | `rgb(255 255 255 / 0.1)`                | Borde exterior fino de separación                                                 |
| `--glassHighlight`   | `inset 0 1px 0 rgb(255 255 255 / 0.9)` | `inset 0 1px 0 rgb(255 255 255 / 0.14)` | Reflejo especular superior del cristal                                            |

> En `prefers-reduced-transparency: reduce` y `prefers-contrast: more`, `--glassBg` y `--glassBgStrong` pasan automáticamente a `--bgElevated` y en alto contraste los bordes se refuerzan a `--borderStrong`.

### E. Jerarquía de texto

| Variable          | Claro                | Oscuro               | Uso                                          |
| ----------------- | -------------------- | -------------------- | -------------------------------------------- |
| `--textPrimary`   | `#111318`            | `#f3f5f8`            | Títulos, cuerpo principal, controles activos |
| `--textSecondary` | `#4b5262`            | `#a8b0c0`            | Subtítulos, descripciones, enlaces en reposo |
| `--textTertiary`  | `#677084`            | `#7e8799`            | Metadatos, encabezados del footer, copyright |
| `--textInverse`   | `#ffffff`            | `#111318`            | Texto invertido                              |
| `--textLink`      | `var(--colorAccent)` | `var(--colorAccent)` | Enlaces dentro de texto corrido              |

### F. Sombras y elevación

| Variable           | Claro                              | Oscuro                          | Uso                                        |
| ------------------ | ---------------------------------- | ------------------------------- | ------------------------------------------ |
| `--shadowXs`       | `0 1px 2px rgb(15 23 42 / 0.05)`   | `0 1px 2px rgb(0 0 0 / 0.35)`   | Iconos de marca, botones pequeños          |
| `--shadowSm`       | `0 2px 8px rgb(15 23 42 / 0.06)`   | `0 2px 10px rgb(0 0 0 / 0.4)`   | Tarjetas estándar en reposo                |
| `--shadowMd`       | `0 8px 24px rgb(15 23 42 / 0.08)`  | `0 10px 28px rgb(0 0 0 / 0.48)` | Tarjetas destacadas, elevación media       |
| `--shadowLg`       | `0 18px 42px rgb(15 23 42 / 0.12)` | `0 20px 48px rgb(0 0 0 / 0.58)` | Menú móvil, modales, portada hero de ficha |
| `--shadowGlass`    | `0 6px 24px rgb(15 23 42 / 0.07)`  | `0 10px 28px rgb(0 0 0 / 0.44)` | Controles Liquid Glass en reposo           |
| `--shadowFloating` | `0 12px 32px rgb(15 23 42 / 0.12)` | `0 14px 36px rgb(0 0 0 / 0.56)` | Navbar flotante al hacer scroll            |

### G. Tipografía y escala óptica

Familias tipográficas: **Inter Variable** (UI y display, con soporte `latin-ext` para tildes y macrones) y **Geist Mono Variable** (etiquetas numéricas, contadores y código).

| Variable            | Valor                                     | Uso                                             |
| ------------------- | ----------------------------------------- | ----------------------------------------------- |
| `--fontSans`        | `"Inter", system-ui, sans-serif`          | Cuerpo de texto e interfaz                      |
| `--fontDisplay`     | `"Inter", system-ui, sans-serif`          | Encabezados (`h1`–`h4`)                         |
| `--fontMono`        | `"Geist Mono", ui-monospace, monospace`   | Código, contadores, porcentajes y metadatos     |
| `--textXs`          | `0.75rem`                                 | Etiquetas uppercase, badges pequeños, copyright |
| `--textSm`          | `0.875rem`                                | Navegación, descripciones compactas             |
| `--textBase`        | `1rem`                                    | Texto base de lectura                           |
| `--textLg`          | `1.125rem`                                | Entradillas o destacados                        |
| `--textXl`          | `clamp(1.25rem, 1.15rem + 0.5vw, 1.5rem)` | Títulos de tarjeta / `h3`                       |
| `--text2xl`         | `clamp(1.5rem, 1.3rem + 1vw, 2.125rem)`   | Títulos de sección / `h2`                       |
| `--text3xl`         | `clamp(2rem, 1.6rem + 1.8vw, 3rem)`       | Título principal / `h1`                         |
| `--leadingTight`    | `1.12`                                    | Encabezados grandes                             |
| `--leadingSnug`     | `1.3`                                     | Subtítulos y tarjetas                           |
| `--leadingNormal`   | `1.55`                                    | Cuerpo general                                  |
| `--leadingRelaxed`  | `1.7`                                     | Sinopsis o lectura prolongada                   |
| `--trackingDisplay` | `-0.025em`                                | Títulos display (`--text3xl`)                   |
| `--trackingHeading` | `-0.015em`                                | Encabezados generales                           |
| `--trackingBody`    | `0em`                                     | Texto corrido                                   |
| `--trackingUi`      | `0.005em`                                 | Botones y enlaces UI                            |
| `--trackingLabel`   | `0.04em`                                  | Etiquetas pequeñas en mayúsculas                |

### H. Radios

| Variable       | Valor      | Uso                                                    |
| -------------- | ---------- | ------------------------------------------------------ |
| `--radiusXs`   | `0.375rem` | Enlaces de texto, badges pequeños                      |
| `--radiusSm`   | `0.625rem` | Elementos compactos                                    |
| `--radiusMd`   | `0.875rem` | Botones de lista móvil, miniaturas y portadas internas |
| `--radiusLg`   | `1.25rem`  | Tarjetas de novelas, bloques principales               |
| `--radiusXl`   | `1.75rem`  | Paneles flotantes amplios                              |
| `--radiusFull` | `9999px`   | Cápsulas, navbar, botones circulares                   |

> En navegadores compatibles, `.glassSurface`, `.brandIcon`, `.footerLogoIcon`, el menú móvil y las tarjetas de portada aplican `corner-shape: squircle` progresivamente.

### I. Espaciados

| Variable   | Valor     | Equivalencia aproximada |
| ---------- | --------- | ----------------------- |
| `--space1` | `0.25rem` | `4px`                   |
| `--space2` | `0.5rem`  | `8px`                   |
| `--space3` | `0.75rem` | `12px`                  |
| `--space4` | `1rem`    | `16px`                  |
| `--space5` | `1.5rem`  | `24px`                  |
| `--space6` | `2rem`    | `32px`                  |
| `--space7` | `3rem`    | `48px`                  |
| `--space8` | `4rem`    | `64px`                  |
| `--space9` | `6rem`    | `96px`                  |

### J. Estructura y layout

| Variable            | Valor                                                           | Uso                                              |
| ------------------- | --------------------------------------------------------------- | ------------------------------------------------ |
| `--containerMax`    | `75rem`                                                         | Ancho máximo del contenedor principal (`1200px`) |
| `--containerNarrow` | `52rem`                                                         | Contenedor estrecho (`832px`)                    |
| `--proseMax`        | `65ch`                                                          | Medida óptima de lectura para párrafos           |
| `--gutter`          | `clamp(1rem, 3vw, 2rem)`                                        | Margen lateral fluido de página                  |
| `--navHeight`       | `3.5rem`                                                        | Altura mínima de la navbar flotante              |
| `--navOffset`       | `clamp(0.625rem, 1.5vw, 1rem)`                                  | Separación superior de la navbar                 |
| `--navClearance`    | `calc(var(--navHeight) + var(--navOffset) * 2 + var(--space4))` | Compensación superior y `scroll-padding-top`     |
| `--zFloating`       | `90`                                                            | Botón flotante "Volver arriba"                   |
| `--zHeader`         | `100`                                                           | Navbar flotante fija                             |
| `--zPopover`        | `200`                                                           | Capas emergentes y skip link                     |

### K. Movimiento y curvas

| Variable           | Valor                             | Uso                                                  |
| ------------------ | --------------------------------- | ---------------------------------------------------- |
| `--easeOut`        | `cubic-bezier(0.23, 1, 0.32, 1)`  | Entradas, salidas, hover, popover y View Transitions |
| `--easeInOut`      | `cubic-bezier(0.77, 0, 0.175, 1)` | Desplazamientos continuos en pantalla                |
| `--easeDrawer`     | `cubic-bezier(0.32, 0.72, 0, 1)`  | Paneles o cajones laterales                          |
| `--durationPress`  | `120ms`                           | Respuesta al pulsar (`:active`)                      |
| `--durationFast`   | `180ms`                           | Hover, enlaces, botones de icono, menú móvil         |
| `--durationNormal` | `240ms`                           | Transiciones de tarjetas o paneles                   |
| `--durationSlow`   | `350ms`                           | Paneles grandes                                      |

### L. Controles nativos

| Variable           | Claro     | Oscuro    | Uso                         |
| ------------------ | --------- | --------- | --------------------------- |
| `--scrollbarTrack` | `#e5e5ea` | `#171a22` | Pista de `scrollbar-color`  |
| `--scrollbarThumb` | `#8e8e93` | `#636978` | Pulgar de `scrollbar-color` |

---

## 4. Utilidades, Materiales y Patrones Visuales

### Clases utilitarias y materiales globales

- **Layout y texto:** `.containerLayout` (`min(100% - var(--gutter) * 2, var(--containerMax))`), `.textSecondary`, `.textMuted`, `.visuallyHidden`.
- **Cristal líquido:** `.glassSurface` (tarjeta o panel translúcido con `--glassBg`, `--glassOuterBorder`, `--glassHighlight` y `--shadowGlass`) y `.glassPill` (variante en cápsula `--radiusFull` usada en navbar y "Volver arriba").
- **Interacción:** `.pressable` (`:active { transform: scale(0.97) }` en `--durationPress var(--easeOut)`) e `.iconButton` + `.iconSvg` (`2.5rem × 2.5rem`, ampliado a `2.75rem` en puntero táctil).
- **Portadas:** `.coverFrame` mantiene relación de aspecto fija `1 / 1.43` con fondo `--bgSubtle`, borde `--borderSubtle` y suavizado _squircle_ progresivo.

### Componentes transversales

- **Navbar flotante y menú móvil:** cápsula fija superior separada del borde (`--navOffset`, `--gutter`); por debajo de `44rem` despliega un panel flotante alineado al ancho del contenedor con filas de `3rem` y punto indicador en la sección activa.
- **Footer:** `4` columnas desde `48rem`, cabecera de marca centrada + `3` columnas desde `30rem`, y `1` columna centrada en móvil estrecho.
- **Tarjetas de novela:** portada superior `1 / 1.43` sobre `--bgSurface` con borde `--borderSubtle`, título truncado a `2` líneas y fila inferior con autor truncado y badges; al hover en puntero fino realza borde a `--colorAccentBorder`, sombra `--shadowMd` y título a `--colorAccent`.
- **Badges de estado y clasificación:**
  - `Finalizada`: cápsula compacta con `--colorSuccessSoft`, `--colorSuccessBorder` y `--colorSuccess`.
  - `+18`: cápsula compacta con `--colorDangerSoft`, `--colorDangerBorder` y `--colorDanger`.
  - `Patreon`: cápsula con `--colorPatreonSoft`, `--colorPatreonBorder` y `--colorPatreon`.
  - `No publicado`: tarjeta con fondo `--bgCanvas`, borde discontinuo, portada/título atenuados (`opacity: 0.55`) y badge en `--colorWarning` sobre tinte cálido.
  - Variantes de volumen (`Ex`, `Parte 2 · ENG`, etc.): píldora neutra en `--bgSubtle` + `--borderDefault`.
  - Medallas de posición en ranking: píldora translúcida oscura sobre la esquina superior izquierda de la portada, con acabados oro, plata y bronce para el Top 3.
- **Modales:** ventana centrada (`29rem` máx.) sobre `--bgElevated` con `--shadowLg`, telón `--bgScrim` con desenfoque sutil (`4px`), entrada/salida suave en escala y opacidad, y botón de descarga (o botón destacado `--colorPatreonSoft` cuando es exclusivo de Patreon).

### Patrones por vista

- **Portada:** hero centrado con estadísticas en `.glassSurface`; secciones adaptadas por `@container`: últimos lanzamientos (`1` → `2` columnas), `3` destacadas (`1` → `2` → `3` columnas), comisiones/donaciones alineadas al pie con `subgrid`, tarjeta de perfil con video `16 / 9` (miniatura recortada para ocultar barras negras y botón central en `--glassBgStrong`) y botón de enlace a `Sobre mí` al pie de su contenido, y banner social en `.glassSurface`.
- **Catálogo (`/novelas/`):** cabecera con contador en `Geist Mono`, barra de búsqueda en píldora, panel flotante de filtros por chips, selector de orden, barra de filtros activos y grilla adaptable con paginación por pestañas.
- **Ficha de novela (`/novelas/<slug>/`):** cabecera en `2` columnas desde `40rem` con portada fija a la izquierda (`--radiusLg`, `--shadowLg`), sinopsis con límite visual de `7` líneas (`--synopsisMaxLines: 7`) y desvanecimiento inferior desplegable, nota editorial con borde izquierdo `--colorWarning`, volúmenes por scan (`2` → `4` columnas), ficha técnica (`1` → `2` → `3` columnas) y carrusel horizontal de series relacionadas (`2` a `5` tarjetas visibles con puntos indicadores).
- **Ranking (`/ranking/`):** barra de controles segmentados (periodo y `Top 10` / `Todas`), podio destacado de 3 columnas para el Top 3 seguido de grilla de 4 columnas para el resto, mostrando el porcentaje de visitas en píldora monoespaciada.
- **Comisiones (`/comisiones/`):** cabecera compacta, grilla de `3` planes alineada por `subgrid` (`1` → `3` columnas desde `48rem` en `@container`) con miniaturas animadas decorativas (`16 / 9`, `object-fit: cover`, AVIF animado con respaldo GIF) y tarifas/plazos en `Geist Mono`, nota centrada de ajuste con borde izquierdo `--colorWarning`, pasos numerados (`1` → `2` columnas desde `40rem`), `3` tarjetas de condiciones alineadas con `subgrid` (acento `--colorPatreon*` para la liberación posterior) y banner final de contacto en `.glassSurface`.
- **Donaciones (`/donaciones/`):** cabecera compacta, tarjeta de aporte por Ko-fi (`1` → `2` columnas desde `48rem` en `@container`) con miniatura animada (`16 / 9`, `object-fit: cover`, AVIF animado con respaldo GIF) y modal nativa (`29rem` máx.) que aloja el panel de Ko-fi sobre superficie clara propia (`color-scheme: only light`), grilla de `2` planes mensuales de Patreon sin miniaturas alineados por `subgrid` (`1` → `2` columnas desde `44rem` con tarifas en `Geist Mono` y acento `--colorPatreon*`) y grilla adaptable (`auto-fit`) de tarjetas para el historial de donaciones con píldora de monto, fecha en `Geist Mono` y mensaje destacado.
- **Sobre mí (`/sobre-mi/`):** cabecera alineada al contenedor principal con `<h1>` y entradilla opcional, seguida de una tarjeta de lectura centrada (`--containerNarrow`, `--bgSurface`, `--borderSubtle`, `--radiusLg`, `--shadowSm`, _squircle_ progresivo) con tipografía editorial limitada a `--proseMax` para contenido Markdown (`h2`–`h6`, negritas, cursivas, enlaces, listas con marcadores en `--colorAccent`, citas con borde izquierdo `--colorAccent`, código, tablas e imágenes).
- **Páginas legales (`/dmca/` y `/privacidad/`):** cabecera con píldoras de categoría y fecha en `Geist Mono`, barra de anclas en píldora, grilla de `3` tarjetas de resumen alineadas por `subgrid` (`1` → `3` columnas desde `48rem` en `@container`), bloques de lectura estructurada limitados a `--proseMax`, pasos numerados en `Geist Mono` (`1` → `2` columnas desde `40rem` en DMCA) o grilla de especificaciones técnicas y lista de definiciones (`1` → `2` columnas desde `44rem` y `40rem` respectivamente en Privacidad), avisos con borde izquierdo `--colorWarning` o `--colorAccent` y banner final de contacto en `.glassSurface`.
- **Página 404 (`/404.html`):** hero editorial centrado dentro de `--containerNarrow` con píldora `Error 404` (`Geist Mono`), título display, entradilla limitada a `--proseMax`, cápsula `.glassSurface` con la ruta solicitada en `Geist Mono`, grupo de botones con jerarquía primaria, secundaria y sutil adaptado a ancho completo por `@container` (`< 28rem`) y fila inferior de enlaces rápidos en píldora tras divisor sutil.
