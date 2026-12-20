# Saosora Grimoire

Sitio web oficial de **Saosora Grimoire** ([saosoragrimoire.com](https://saosoragrimoire.com)), el espacio de **Saosora** (miembro de **Zeepubs**) dedicado a publicar novelas ligeras maquetadas al formato **ePub** para su lectura en dispositivos y aplicaciones electrónicas.

> Este documento ofrece una visión general pensada para lectores y personas que visitan el repositorio. Para consultar la arquitectura, el esquema de datos y la automatización, revisa **[AGENTS.md](AGENTS.md)**; para conocer el sistema visual, la paleta y los criterios de diseño, revisa **[DESIGN.md](DESIGN.md)**.

---

## Canales y enlaces

- **Sitio web:** [saosoragrimoire.com](https://saosoragrimoire.com)
- **X (Twitter):** [@Saosora_](https://x.com/Saosora_)
- **YouTube:** [@Saosora97](https://www.youtube.com/@Saosora97)
- **Patreon:** [patreon.com/Saosora](https://patreon.com/Saosora)
- **Ko-fi:** [ko-fi.com/saosora](https://ko-fi.com/saosora)
- **PayPal:** [paypal.me/Saosora](https://paypal.me/Saosora)
- **Contacto:** `saosora15@gmail.com`

---

## Qué incluye la web

- **Portada (`/`):** presenta los lanzamientos más recientes, las obras destacadas según las visitas de los últimos días y un vídeo de muestra del proceso de maquetación.
- **Catálogo (`/novelas/`):** reúne las novelas ligeras publicadas con buscador por título (incluido idioma original e inglés), filtros combinados por demografía, géneros, estado (`Finalizada`), contenido `+18` y disponibilidad (`Descarga libre` / `Patreon`), ordenamiento y fichas individuales con sinopsis, obras relacionadas y descarga por volumen y grupo traductor (vía MediaFire o Patreon).
- **Ranking (`/ranking/`):** muestra las novelas más vistas del sitio en ventanas de 7, 21 y 30 días.
- **Comisiones (`/comisiones/`):** detalla el servicio de maquetación de PDF a ePub 3.0 con planes según extensión, plazos y condiciones.
- **Donaciones (`/donaciones/`):** reúne las vías de apoyo mediante Ko-fi (con panel incrustado en ventana modal bajo demanda) y suscripción en Patreon, junto con el historial público de donaciones.
- **Sobre mí (`/sobre-mi/`):** página personal editable en Markdown con presentación, enlaces y detalles sobre el trabajo de maquetación.
- **Páginas legales (`/dmca/` y `/privacidad/`):** recoge el aviso sobre derechos de autor y retirada de contenido (DMCA) y la política de privacidad transparente sin cookies propias.

---

## Cómo funciona

- **Web estática con Hugo:** todo el sitio se genera con **Hugo** y se publica en **Cloudflare Pages**.
- **Portadas externas:** las portadas de cada novela y de sus volúmenes se alojan en **Cloudflare R2** (`https://img.saosoragrimoire.com`) para mantener el repositorio ligero.
- **Ranking automático:** una automatización diaria en GitHub Actions consulta métricas agregadas y anónimas de **Cloudflare Web Analytics** y actualiza los datos del ranking cuando hay cambios.
- **Apariencia adaptable:** la interfaz cuenta con modo claro y oscuro, tipografía optimizada para lectura y estética *Liquid Glass* accesible.

---

## Mapa rápido del repositorio

| Ruta | Para qué sirve |
| --- | --- |
| `content/` | Textos de las secciones del sitio y fichas individuales de cada novela en `content/novelas/`. |
| `archetypes/` | Plantilla base para crear nuevas fichas de novelas. |
| `data/` | Archivos de datos generados automáticamente (`ranking.json` y `latest-releases.json`). |
| `layouts/` y `assets/` | Plantillas HTML, estilos CSS y comportamiento en JavaScript de cada vista. |
| `static/` | Fuentes tipográficas, iconos, sprites SVG e imágenes locales. |
| `scripts/` y `.github/` | Scripts de datos (`latest-releases.js`, `fetch-ranking.js`) y flujo diario que actualiza el ranking desde Cloudflare. |
| `hugo.toml` | Configuración global del sitio, enlaces sociales y parámetros generales. |

---

## Uso en local

El proyecto utiliza **Hugo** (`v0.170.1`) y **Node.js** (`v24.14.1`). Para actualizar los últimos lanzamientos y levantar una vista previa en tu equipo o generar los archivos finales del sitio (en Windows PowerShell):

```powershell
# Servidor local de desarrollo
node scripts/latest-releases.js; hugo server --gc --minify --cleanDestinationDir

# Compilación de producción
node scripts/latest-releases.js; hugo --gc --minify --cleanDestinationDir
```

Las carpetas `/public/` y `/resources/` se generan al compilar y quedan excluidas del control de versiones.

---

## Documentación de referencia

- **[AGENTS.md](AGENTS.md):** guía técnica de arquitectura, estructura de plantillas, esquema completo de las fichas de novelas, scripts, automatización y convenciones del código.
- **[DESIGN.md](DESIGN.md):** guía del sistema visual, tokens de color, tipografía, espaciados, materiales y reglas de accesibilidad.
