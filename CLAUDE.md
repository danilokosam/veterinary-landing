# CLAUDE.md — Fuente única de verdad del proyecto

> Este documento manda sobre cualquier convención implícita. Cualquier humano o agente de IA que
> trabaje en el repo **debe leerlo antes de escribir código** y **actualizarlo** cuando cambie una
> decisión. Si el código y este archivo discrepan, se corrige uno de los dos en el mismo commit.

---

## 1. Qué es y para qué sirve

Landing page comercial de una **clínica veterinaria** cuyo único objetivo de negocio es
**convertir visitas en conversaciones de WhatsApp** (citas, consultas y urgencias).

- **KPI principal:** envíos válidos del formulario → apertura de `https://wa.me/<número>?text=…`.
- **KPI secundario:** clics en CTAs directos de WhatsApp (hero, navbar, sección de equipo).
- **Público:** dueños de mascotas en la zona de la clínica, mayoritariamente en **móvil** y con redes
  móviles irregulares → el rendimiento y la claridad mandan sobre la decoración.
- **SEO local:** posicionar para búsquedas tipo "veterinaria cerca de mí", "veterinario urgencias
  <ciudad>".

## 2. Estado y milestones

| #   | Milestone                                                                                      | Estado   |
| --- | ---------------------------------------------------------------------------------------------- | -------- |
| 1   | Base y documentación (Astro + Tailwind + TS + Vitest + Playwright, estructura, este archivo)   | ✅ Hecho |
| 2   | TDD core y datos: esquemas Zod, datos de la clínica, JSON-LD `VeterinaryCare`, módulo WhatsApp | ✅ Hecho |
| 3   | UI estática y responsive de todas las secciones, con imágenes y fuentes optimizadas            | ✅ Hecho |
| 4   | Animaciones GSAP + ScrollTrigger dentro del presupuesto de rendimiento                         | ✅ Hecho |
| 5   | E2E completos, accesibilidad, auditoría de rendimiento y cierre de este documento              | ✅ Hecho |

Se trabaja **un milestone cada vez**; al cerrarlo se detiene el trabajo para que el responsable lo revise.

## 3. Stack exacto

| Capa       | Herramienta                            | Versión  | Notas                                                                                                                   |
| ---------- | -------------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------- |
| Framework  | Astro                                  | `^7.4`   | `output: 'static'` (SSG). Sin integraciones de UI frameworks (React/Vue…).                                              |
| Estilos    | Tailwind CSS                           | `^4.3`   | Vía `@tailwindcss/vite`. Configuración **CSS-first** en `src/styles/global.css` (`@theme`). No hay `tailwind.config.*`. |
| Lenguaje   | TypeScript                             | `~6.0`   | `astro/tsconfigs/strictest` (incluye `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`…).              |
| Validación | Zod                                    | `^4.6`   | Datos de contenido y formulario.                                                                                        |
| Animación  | GSAP + ScrollTrigger                   | `^3.15`  | Carga diferida, ver §9.                                                                                                 |
| Unit tests | Vitest + `@vitest/coverage-v8`         | `^5.1`   | Config con `getViteConfig` de Astro (comparte alias y plugins).                                                         |
| E2E        | Playwright + `@axe-core/playwright`    | `^1.65`  | Contra el **build de producción**; proyectos desktop y móvil (Pixel 7).                                                 |
| SEO        | `@astrojs/sitemap`, JSON-LD propio     | —        | Ver §8.                                                                                                                 |
| Formato    | Prettier + plugins de Astro y Tailwind | `^3.10`  | Ordena las clases de Tailwind automáticamente.                                                                          |
| Runtime    | Node.js                                | `26 LTS` | `.nvmrc` = `26.14.0` (`nvm use`). Mínimo de Astro 7: `>=22.23.4`.                                                       |

**Vite 8** se fija con `overrides` en `package.json` a una única versión (la de Astro) para evitar tipos
duplicados entre Astro, Tailwind y Vitest. No eliminar el override sin comprobar `npm ls vite`.

> 🔒 **Seguridad:** `npm audit` debe dar **0 vulnerabilidades**. Se comprueba al actualizar
> dependencias y antes de cada deploy. Astro se mantiene en la última versión menor de la v7.

## 4. Comandos

```bash
npm install                 # dependencias
npm run playwright:install  # navegador Chromium para E2E (una vez por máquina)

npm run dev                 # servidor de desarrollo → http://localhost:4321
npm run build               # astro check + build estático en dist/ + presupuesto (FALLA si se supera)
npm run preview             # sirve dist/ en :4321
npm run budget              # solo el presupuesto estático sobre dist/ (scripts/check-budget.ts)
npm run audit               # build + Lighthouse móvil y desktop con umbrales (informes en reports/)
npm run audit:lighthouse    # Lighthouse sobre el dist/ actual
npm run fonts:subset        # regenera los subconjuntos de fuentes y sincroniza unicode-range

npm run check               # chequeo de tipos de .astro y .ts
npm test                    # Vitest (una pasada)
npm run test:watch          # Vitest en modo watch (bucle TDD)
npm run test:coverage       # cobertura (umbrales en vitest.config.ts)
npm run test:e2e            # Playwright: build + preview en el puerto 4322 (no choca con `npm run dev`)
npm run test:e2e:ui         # Playwright en modo UI
npm run test:all            # check + unit + e2e  ← debe pasar antes de cada commit
npm run format              # Prettier
npm run og:image            # regenera public/og-image.png (1200×630) con sharp
npm run icons               # regenera favicon PNG, apple-touch-icon, iconos 192/512 y site.webmanifest
npm run docs:screenshots    # build + capturas del README en docs/ (hero y página completa, desktop y móvil)
```

## 5. Estructura de carpetas

```
.
├── CLAUDE.md                  # este documento
├── example-landing/landing.png  # referencia visual local (ignorada por git): estructura, NO paleta
├── public/                    # estáticos servidos tal cual (favicon, robots.txt, og-image)
├── src/
│   ├── assets/
│   │   ├── images/            # maestros JPEG (y PNG recortado del hero) + registro por clave + CREDITS.md
│   │   └── fonts/             # woff2 en subconjunto (servidos) + original/ (fuente de fonts:subset)
│   ├── components/
│   │   ├── AnimationLoader.astro   # carga diferida de GSAP (tras load + idle + secciones listas)
│   │   ├── DeferredSections.astro  # renderizado progresivo de secciones (content-visibility)
│   │   ├── ui/                # primitivos: Button, Icon, SectionHeading, ResponsiveImage,
│   │   │                      #   FloatingShapes, ScrollProgress
│   │   └── sections/          # Navbar, Hero, FranjaDestacados, Manifiesto, PasosAtencion, BandaMarquee,
│   │                          #   EquipoVeterinario, Testimonios, FormularioWhatsApp (+ .client.ts),
│   │                          #   Footer, WhatsAppFlotante
│   ├── data/                  # datos tipados + esquemas Zod (clínica, contenido, servicios…)
│   ├── layouts/               # BaseLayout (html, head, SEO, loaders)
│   ├── lib/
│   │   ├── whatsapp/          # lógica PURA: sanitizar, validar, mensaje, URL (+ open.ts)
│   │   ├── seo/               # builders puros de metadatos y JSON-LD
│   │   ├── animations/        # coreografía GSAP inyectable + planificador + events.ts
│   │   ├── time/              # reloj de la clínica (formato y zona horaria, puro)
│   │   └── dom/               # DOM sin GSAP: secciones diferidas, tono del nav, reloj, altura del hero
│   ├── pages/                 # rutas (hoy solo index.astro)
│   └── styles/global.css      # @font-face, tokens (@theme), capa base y utilidades
├── tests/
│   ├── unit/                  # Vitest — *.test.ts (happy-dom donde hace falta DOM)
│   └── e2e/                   # Playwright — *.spec.ts
├── scripts/                   # check-budget.ts, lighthouse.ts, subset-fonts.ts, generate-og-image.mjs,
│                              #   generate-icons.mjs, take-screenshots.mjs
├── docs/                      # capturas del README (npm run docs:screenshots)
└── reports/                   # informes de Lighthouse (ignorado por git)
```

## 6. Reglas de arquitectura

1. **Dependencias de dirección única:** `pages → sections → ui`, y todo puede importar `lib` y `data`.
   `ui` nunca importa `sections`; `lib` **nunca** importa componentes ni toca el DOM, salvo
   `lib/animations` y `lib/dom`, que reciben el `document`, `window` o `gsap` **inyectados** para
   poder testearse con happy-dom.
2. **Lógica pura en `lib/`:** funciones deterministas, sin efectos secundarios, 100 % testeables en
   Node. Los componentes solo orquestan.
3. **Datos fuera de los componentes:** textos de negocio, servicios, teléfonos, horarios y
   testimonios viven en `src/data/` y se **validan con Zod en build** (si un dato es inválido, el
   build falla). Una sola fuente de verdad para NAP (nombre, dirección, teléfono), reutilizada por
   UI, footer y JSON-LD.
4. **Cero JS por defecto:** componentes `.astro` estáticos. El JS de cliente solo entra mediante
   `<script>` de Astro (empaquetado y diferido) para: formulario de WhatsApp, menú móvil y animaciones.
   **Prohibido** añadir React/Vue/Svelte o directivas `client:*` sin un ADR en §13.
5. **Alias de imports:** `@/…` → `src/…`. Nada de rutas relativas tipo `../../..`.
6. **Escalabilidad:** las páginas futuras (blog, especialistas, reservas) se añaden como nuevas rutas
   en `pages/` y nuevas colecciones en `data/` o `content/`, reutilizando `BaseLayout`, `ui/` y
   `lib/seo` sin modificarlos.
7. **Nombres:** componentes `PascalCase.astro`; módulos `kebab-case.ts`; tests reflejan la ruta del
   módulo (`src/lib/whatsapp/build-url.ts` → `tests/unit/whatsapp/build-url.test.ts`).

### Datos de la clínica (`src/data/`)

- ⚠️ **Hoy son DATOS DE EJEMPLO** ("Clínica Veterinaria Huella Viva", Madrid, `+34 600 000 000`,
  dominios `.example`). Antes de publicar se sustituyen en `clinic.ts`, `team.ts`,
  `testimonials.ts` y `site.ts`, y se regenera la imagen OG (`scripts/generate-og-image.mjs`). No se
  usa el número de ejemplo para pruebas manuales de envío, porque podría ser de alguien real.
- Cada archivo exporta datos ya pasados por `Schema.parse()`: un dato inválido **rompe el build**.
- Los esquemas (`schemas.ts`) imponen las reglas de diseño: exactamente 4 pasos numerados del 1 al 4,
  al menos 4 destacados, ids únicos, horarios `HH:MM` con cierre posterior a la apertura,
  teléfono E.164 y URLs `https`.
- Las imágenes se referencian con **claves** (`image: 'gato-atigrado'`) que `resolveImage()`
  (`src/assets/images/index.ts`) traduce en build; así los datos siguen siendo testeables en Node.
- Los textos de la página (hero, encabezados de sección y formulario) viven en `content.ts`.
- `SECTION_IDS` (`navigation.ts`) es la fuente de verdad de los ids de sección y las anclas.

## 7. Diseño y estilos

### Referencia visual

`example-landing/landing.png` (solo local, en `.gitignore`) define la **estructura y la jerarquía**, no los colores:
hero oscuro a pantalla completa con titular serif + foto protagonista → franja de color con
tarjetas de mascotas/servicios → "pasos" en 4 columnas con icono y número → bloque de
especialista con foto recortada y formas decorativas → testimonio sobre fondo oscuro → footer
de 3 columnas (sobre nosotros, contacto, enlaces).

### Paleta "Pino & Coral" (deliberadamente distinta del ámbar/marrón de la referencia)

| Token                    | Hex                   | Uso                                                                      |
| ------------------------ | --------------------- | ------------------------------------------------------------------------ |
| `pine-950` / `pine-900`  | `#0b1f1c` / `#10302b` | Fondos oscuros: hero, testimonios, footer                                |
| `pine-700`               | `#1d5a4f`             | Texto de acento sobre claro, iconos                                      |
| `pine-200` / `pine-100`  | `#cfe3dc` / `#e4f0eb` | Texto secundario sobre oscuro / superficies suaves                       |
| `coral-500`              | `#f2704f`             | CTA primario (con texto `pine-950`), franja destacada, números de pasos  |
| `coral-700`              | `#b8411f`             | Enlaces y acentos sobre fondo claro; CTA con texto blanco                |
| `cream-50` / `cream-100` | `#fbf8f3` / `#f3ede2` | Fondos claros                                                            |
| `ink` / `muted`          | `#1b2422` / `#56635f` | Texto principal / secundario                                             |
| `whatsapp`               | `#25d366`             | Solo icono/indicador de WhatsApp (y fondo del botón flotante, sin texto) |

**Contrastes verificados (WCAG AA ≥ 4.5:1):** `pine-950` sobre `coral-500` = 5.87 · blanco sobre
`coral-700` = 5.51 · blanco sobre `pine-900` = 14.19 · `ink` sobre `cream-50` = 14.99 · `muted` sobre
`cream-50` = 5.92 · `coral-700` sobre `cream-50` = 5.20 · `pine-200` sobre `pine-900` = 10.59.
🚫 **Nunca** texto blanco sobre `coral-500` (no llega a AA).

### Tipografía

- `font-display` y `font-sans` → **Nunito Variable** (sans redondeada, petición del cliente a partir
  de un vídeo de referencia). Titulares grandes en `font-black` (900), titulares de tarjeta en
  `font-extrabold`, texto en 400 y UI en 600. Un solo archivo para toda la página.
- Fuente **self-hosted** en `src/assets/fonts/` (woff2, eje `wght` 200–1000, OFL), con
  `font-display: swap`, **precargada** en `BaseLayout` con `?url`.
- Nunito no incluye `★` ni las flechas `← ↑ → ↓`: esos glifos se pintan con la fuente del sistema.
- **Subconjunto** (`npm run fonts:subset`, a partir de `fonts/original/`): ASCII + español +
  tipografía habitual (`SUBSET_CHARS` en `scripts/subset-fonts.ts`). El script sincroniza el
  `unicode-range`, y un test falla si algún texto de `src/data/` usa un glifo no incluido.
- Fallback métrico `Nunito Fallback` **por grupo de pesos**: Arial (100–549), Arial Bold (550–749) y
  Arial Black (750–1000), con `size-adjust` medido en el navegador (ancho de un texto de muestra,
  Nunito ÷ Arial del grupo) y `*-override` a partir de las métricas de Nunito. Con una sola Arial,
  los titulares en Black cortaban las líneas en otro sitio y el hero saltaba al llegar la fuente
  (CLS 0,048; era el fallo intermitente del test de CLS). Un E2E retrasa la fuente 1,5 s y lo vigila. Si se cambia de fuente,
  hay que recalcularlos. Nada de Google Fonts por CDN.

### Imágenes

- Los **maestros JPEG** van en `src/assets/images/<clave>.jpg` (≤ 1600 px de lado). Excepción: el
  hero es un **PNG recortado** (`hero-golden.png`: sin fondo, cabeza y cuello, bordes desvanecidos;
  hecho con `rembg`, modelo `isnet-general-use`). `ResponsiveImage` usa PNG como respaldo cuando el
  maestro es PNG, para conservar la transparencia. Créditos y
  licencias en `src/assets/images/CREDITS.md`: hoy son fotos **CC0 provisionales** de Openverse
  (StockSnap, WordPress Photo Directory y rawpixel). Unsplash bloquea la descarga automatizada; no
  se sortea.
- Se renderizan **siempre** con `ui/ResponsiveImage.astro`, que usa `<Picture>` de `astro:assets` con
  **AVIF + WebP** (y JPG de respaldo), `widths` y `sizes` reales, y `width`/`height` (cero CLS).
- **Carga diferida por defecto** (`loading="lazy"`, `decoding="async"`): el navegador no descarga una
  imagen hasta que el usuario se acerca a ella. La **única excepción es la imagen del hero**
  (`priority`), porque es candidata a LCP: diferirla empeoraría la carga percibida.
- Un test unitario impide claves sin archivo y archivos huérfanos; los E2E verifican `loading`,
  `fetchpriority`, AVIF/WebP y que las imágenes lejanas no se piden al cargar.
- En el test E2E de lazy loading se emula 4G por CDP: Chrome precarga a 1250 px en 4G, pero a
  unos 3000 px con conexión desconocida (como en local), y sin la emulación el test no sería determinista.

### Componentes

- `ui/`: `Button` (variantes `primary`/`dark`/`outline-light`/`outline-dark`), `Icon` (Lucide +
  Simple Icons, SVG estático; decorativo salvo que reciba `label`), `SectionHeading` (tonos
  `light`/`dark`/`accent`), `ResponsiveImage`, `FloatingShapes` (decoración `aria-hidden` con
  `data-decor` y `data-parallax-speed` para el Milestone 4; la rotación usa la propiedad CSS `rotate`
  para no chocar con el `transform` de GSAP).
- `sections/`: `Navbar` (**fijo**, diseño de la referencia: pastilla "Menú" + "Madrid · hora de la
  clínica" a la izquierda, logo centrado, "Escríbenos" (WhatsApp) y "Pedir cita" a la derecha; toma
  el tono de la sección que tiene debajo, ver abajo; los enlaces de sección viven en el menú
  desplegable con **Popover API** nativa en todos los tamaños; la hora la pinta
  `lib/dom/clinic-clock.ts` con `clinic.timeZone`), `Hero` (diseño de la referencia: brillo coral, palabra gigante "HUELLA" arriba, perro recortado
  delante y centrado, titular y botones abajo a la izquierda, texto y tarjeta de guardia abajo a la
  derecha; en móvil se apila titular → "HUELLA" → perro → texto y tarjeta. La palabra mide
  20vw (cabe desde 320 px), lleva sus etiquetas en una fila propia encima y el perro solo tapa su
  parte baja; la columna móvil es `minmax(0,1fr)` para que nada la ensanche. Lo vigila un E2E que
  mide el texto pintado con `Range` en 320–430 px), `FranjaDestacados`
  (scroll-snap en móvil, 4 columnas en desktop), `Manifiesto` (sin id ni entrada en el menú; palabras
  gigantes de `content.ts`, 3–5, una palabra de ≤ 12 letras por línea, tamaño `text-manifesto`
  para que "Acompañamos" quepa desde 320 px), `PasosAtencion`, `EquipoVeterinario`,
  `Testimonios` (carrusel con scroll-snap controlado por la lista de nombres), `FormularioWhatsApp` (+ `.client.ts`), `Footer`
  `WhatsAppFlotante` y `VolverArriba` (botón flotante centrado encima del de WhatsApp; visible
  cuando el hero sale de pantalla, con `IntersectionObserver`; transición de 0,3 s solo con
  opacity/transform).
- **Nav por secciones:** cada sección declara `data-nav-theme` (`dark` | `coral` | `light`) y
  `lib/dom/nav-theme.ts` copia en el `<header data-nav>` el tono de la sección que cruza una línea
  de 1 px a media altura del nav (un IntersectionObserver, sin escuchar `scroll`). Los colores
  cambian por CSS (`group-data-[nav-theme=…]/nav:`, 0,3 s): fondo translúcido con `backdrop-blur`,
  texto y logo, y la píldora del CTA se invierte (clara sobre oscuro, oscura sobre coral/crema).
  En coral el texto es `pine-950` (nunca blanco). Una sección nueva **debe** llevar `data-nav-theme`.
  Si una sección tiene menos de 80 px de relleno superior, lleva `scroll-mt-*` para que un salto
  por ancla no tape su titular (`#servicios`, `#contacto`).
- Hooks de test y animación estables: `data-nav`, `data-nav-theme`, `data-clinic-clock`,
  `data-hero-zoom` (envoltorio con el ancla `#inicio`), `data-hero-sticky`, `data-hero-spacer`,
  `data-hero-frame`, `data-hero-fade`, `data-hero-paw`, `data-hero-cover`,
  `data-hero-badge`, `data-hero-bottom`, `data-hero-image`, `data-highlight`, `data-step`,
  `data-step-number`, `data-step-icon`, `data-decor`, `data-slide`, `data-dot` (nombres de las opiniones),
  `data-service-parallax`, `data-scatter` / `data-letter`, `data-field-error`.

### Reglas de Tailwind

- Mobile-first: estilos base para móvil y `sm:`/`md:`/`lg:` hacia arriba.
- **Solo tokens del `@theme`**; prohibidos valores arbitrarios de color (`bg-[#…]`). Si falta un
  token, se añade a `global.css` y a la tabla de arriba.
- Contenedor estándar: utilidad `container-page`. Titulares: `text-display` / `text-section`.
- Sin `@apply` en componentes salvo primitivos de `ui/`; se prefiere la composición de clases.

## 8. SEO local

- `<html lang="es">`, `<title>` único (10–60 caracteres) y `meta description` (70–160, ideal 120–160).
  `buildPageMeta` **lanza en build** si se incumplen; los valores por defecto viven en `src/data/site.ts`.
- `link rel="canonical"` absoluto (desde `site` en `astro.config.mjs`, configurable con
  `PUBLIC_SITE_URL`).
- **Open Graph** (`og:title`, `og:description`, `og:image` 1200×630, `og:locale=es_ES`, `og:type`) y
  **Twitter Card** `summary_large_image`.
- **JSON-LD `VeterinaryCare`** (subtipo de `LocalBusiness`), generado desde `src/data/` por
  `src/lib/seo/`: `name`, `url`, `telephone`, `address` (`PostalAddress`), `geo`,
  `openingHoursSpecification`, `priceRange`, `image`, `sameAs`, `areaServed`, `hasMap`,
  `foundingDate` y un `ContactPoint` con la URL de WhatsApp (`hoursAvailable` 24 h si hay urgencias).
- El JSON-LD se incrusta **siempre** con `serializeJsonLd()`, que escapa `< > &` y U+2028/U+2029:
  ningún dato puede cerrar el `<script>`. Nunca `JSON.stringify` directo en `set:html`.
- `BaseLayout` genera todo lo anterior. Cada página nueva solo pasa `title`/`description` (y, si
  aplica, `jsonLd` extra); nunca escribe metaetiquetas a mano.
- Imagen OG provisional: `public/og-image.png`, generada con `npm run og:image`. Se declaran
  `og:image`, `og:image:secure_url`, `og:image:type` y las dimensiones, que son los requisitos de
  WhatsApp y Facebook.
- **URL del sitio** (`src/lib/seo/site-url.ts`, usada en `astro.config.mjs`): `PUBLIC_SITE_URL` →
  variables del hosting (Vercel `VERCEL_PROJECT_PRODUCTION_URL` / `VERCEL_URL`, Netlify `URL`,
  Cloudflare `CF_PAGES_URL`) → dominio de ejemplo. Siempre en https. Antes estaba fija al dominio
  de ejemplo y por eso las previsualizaciones salían sin imagen.
- **Iconos PNG** (`npm run icons`): `favicon-32x32.png`, `apple-touch-icon-180x180.png`, iconos
  192/512 (y maskable) y `site.webmanifest`. WhatsApp, Facebook, iOS y Android ignoran el SVG.
- Un único `<h1>` por página; jerarquía de encabezados sin saltos.
- `sitemap-index.xml` (automático) y `robots.txt` generado por `src/pages/robots.txt.ts` con la URL real.
- Imágenes con `alt` descriptivo y en español.

## 9. Animaciones GSAP: reglas estrictas

**Solo se animan `transform` (`x`, `y`, `scale`, `rotation`) y `opacity`.**

**Estilo "landing cuidada" (Awwwards / Lapa Ninja), aprobado por el cliente:** ninguna animación
dura más de **0,7 s**; solo eases suaves (`power2.out` / `power3.out`, y `none` en los efectos con
`scrub`); **nada de rebotes** (`back`, `elastic`, `bounce`); entradas con **`once: true`**; y
**ninguna animación infinita**, salvo **una excepción pedida por el cliente: la banda de mascotas**
(marquee), que avanza sola en bucle con CSS (`--animate-marquee`, 40 s, lineal, solo `transform`,
con `motion-safe:`). Los hovers van en CSS (`motion-safe:` y la variante `hover:` de
Tailwind v4, que ya exige `(hover: hover)`), con los tokens `ease-power2-out` / `ease-power3-out`.
Lo verifican los tests: `config.test.ts` recorre todos los presets, `styles/marquee.test.ts` exige
que la banda sea la única animación CSS infinita, y un E2E falla si hay otra animación infinita en
la página.
🚫 Prohibido animar `width`, `height`, `top`, `left`, `right`, `bottom`, `margin`, `padding`,
`box-shadow` o `filter` (generan layout o paint).

1. **El LCP es sagrado:** el titular, el texto y la imagen del Hero **nunca** se ocultan
   (`opacity: 0`, `visibility: hidden`, `autoAlpha`) esperando a JS. El contenido above the fold se
   ve en el HTML estático. Como mucho, se animan decoraciones del hero que no sean candidatas a LCP.
2. **Sin FOUC ni CLS:** el estado inicial oculto se aplica **desde JS** (`gsap.from` / `fromTo`) y
   solo si el elemento está **por debajo del fold en el momento de iniciar** (`isBelowFold`). Lo que
   el usuario ya ve (por ejemplo, si hizo scroll antes de que cargara GSAP) nunca parpadea. Si JS
   falla, el contenido queda visible. Las entradas usan `clearProps`: al terminar, el DOM queda como
   el HTML estático.
3. **Carga diferida:** `src/components/AnimationLoader.astro` (en `BaseLayout`, ~0,4 KB) importa el
   chunk `lib/animations/boot.ts` (GSAP + ScrollTrigger, ~45 KB gzip) tras `load` +
   `requestIdleCallback`. Con `prefers-reduced-motion: reduce` **no se descarga** GSAP. Al montar,
   `boot` marca `<html data-animations="ready">` (lo usan los E2E).
4. **Arquitectura** (`src/lib/animations/`): `config.ts` (coreografía y media queries: **única
   fuente** de duraciones, eases y distancias), `guards.ts` (`assertGpuSafe`: lanza si unas vars
   animan algo distinto de transform/opacity), `viewport.ts` (`isBelowFold`, `parallaxRange`),
   `sections.ts` (una función pura por bloque que recibe `gsap` inyectado y es testeable con un GSAP
   falso), `register.ts` (`gsap.matchMedia()` + un `gsap.context()` por sección; devuelve
   `mm.revert`) y `boot.ts` (enlaza el GSAP real).
5. **Accesibilidad:** todo pasa por `gsap.matchMedia()` con
   `(prefers-reduced-motion: no-preference)`. Con `reduce` no hay animaciones de ningún tipo.
6. **Ganchos de marcado:** `[data-highlight]` / `[data-highlights]`, `[data-steps]` /
   `[data-step-icon]` / `[data-step-line]` / `[data-step-number]`, `[data-decor][data-parallax-speed]`
   `[data-reveal]` (entrada genérica reutilizable en páginas futuras), `[data-split]` / `[data-word]`
   (titulares; los genera `SectionHeading`), `[data-hero-text]`, `[data-highlight-media]`,
   `[data-steps-progress]`, `[data-marquee]` / `[data-marquee-track]`, `[data-manifesto]` /
   `[data-manifesto-line="1|-1"]` (sentido del recorrido) y `[data-scroll-progress]`.
7. **Coreografía** (`config.ts` + `sections.ts`; scroll con GSAP, hovers en CSS):

   | Sección     | Micro-interacciones                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
   | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
   | Global      | Barra de progreso de lectura (`scaleX`, scrub).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
   | Navbar      | Fijo; fondo, texto y CTA cambian de tono al pasar por cada sección (color, 0,3 s, CSS). Subrayado de los enlaces desde la izquierda (`scaleX`, 0,3 s, CSS). Menú móvil: enlaces escalonados (y 12→0, 0,35 s, stagger 40 ms, WAAPI). Botones: elevación de 2 px y empujón del icono.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
   | Hero        | Transición a Servicios **en todas las pantallas** (ideas de los vídeos de referencia). El hero (`[data-hero-sticky]`) es `sticky` **anclado abajo**, `top: min(0px, 100svh − var(--hero-h))` (`lib/dom/hero-height.ts` publica la altura; sin JS el `top` no es válido y no se fija): en móvil, más alto que la pantalla, su final queda a la vista. Le sigue un separador de 90vh (`[data-hero-spacer]`, que es el disparador de ScrollTrigger porque no es sticky). Todo con `motion-safe:`: CSS estático, sin CLS. Con scrub 0,5: se desvanecen el texto, los adornos y `[data-hero-fade]` (palabra gigante, texto y tarjeta); el perro se acerca solo a 1,12; una patita coral SVG (dibujada a 130vmax y escalada desde 0,04, siempre nítida) se hace opaca enseguida y crece; y `[data-hero-cover]` deja la pantalla en coral. Al soltarse el hero entra Servicios (coral) sin corte; desde el 92 % el nav ya va en coral. Se monta en el primer scroll. El ancla `#inicio` está en el envoltorio: saltar a un elemento sticky no lleva arriba del todo. |
   | Servicios   | Una **foto fija** por tarjeta. Tarjetas: y 24→0 (0,6 s, stagger 0,08, `power3.out`). Foto: zoom-out 1,08→1 (0,7 s) en el contenedor y **parallax** de su capa `[data-service-parallax]` (yPercent −8→8 con scrub 0,5 mientras la tarjeta cruza la pantalla; la capa sobresale un 10 % para no dejar huecos). Hover: foto 1,04 y texto −4 px (0,4 s, CSS).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
   | Pasos       | Iconos y números: escala 0,94→1 (0,5 s, `power3.out`, sin rebote). Línea: `scaleX` (0,6 s). Texto: y 12 (0,45 s). Desktop: línea de progreso con scrub.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
   | Manifiesto  | Idea del vídeo de referencia ("WE / SEE / HEAR / TOUCH / FEEL"): cada palabra gigante cruza en sentido alterno (`xPercent` ±14, scrub 0,5) mientras la sección atraviesa la pantalla. Simétrico: con la sección centrada, todo está donde lo pone el HTML. Texto con `[data-reveal]`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
   | Marquee     | **Bucle automático e infinito con CSS** (petición del cliente): `motion-safe:animate-marquee`, `translateX` 0→−50 % en 40 s lineal, sobre el contenido duplicado. No depende del scroll ni de GSAP; quieta con movimiento reducido.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
   | Equipo      | **Nombre letra a letra** (idea del vídeo): las letras de `[data-scatter]` parten de `scatterOffset` (±90 px, ±70 px, ±40°, opacidad 0; pseudoaleatorio determinista) y se juntan con scrub (`top 95%` → `top 55%`). **Foto que se destapa**: marco 0,8→1 y foto 1,3→1 con scrub (`top bottom` → `center 60%`). Bio, credenciales y CTAs escalonados (y 12, 0,45 s); checks con escala 0,9→1. Parallax de la decoración (amplitud 80).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
   | Titulares   | Palabra a palabra desde la máscara (`yPercent` 110→0, 0,6 s, stagger 0,04).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
   | Testimonios | Bloque con y 24 (0,6 s). Estrellas: escala 0,8→1 (0,3 s, stagger 0,04). Al cambiar de opinión, la cita entra con opacidad e y 8 (0,4 s, WAAPI). Punto activo con escala 1,25. **Lista de nombres** (idea del vídeo): grandes y en gris, el activo en blanco con punto coral; son los controles del carrusel y el scroll también los recorre (`animateTestimonialsScroll` emite `testimonials:index`, de `lib/animations/events.ts`, en tramos iguales entre `top 35%` y `bottom 85%`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
   | Formulario  | Tarjeta con y 24 (0,6 s). Beneficios: x −8→0 (0,45 s). Errores: `rise-in` (0,2 s, CSS). Éxito: `fade-up` (0,35 s, CSS). Sin "shake". Nunca `pointer-events: none`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
   | Footer      | Columnas escalonadas (y 24, 0,5 s). Hover de 2 px en redes y "Volver arriba".                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |

   Las micro-animaciones que no dependen de GSAP (menú móvil y cambio de cita) usan **WAAPI** y
   comprueban `prefers-reduced-motion`; las de CSS usan `motion-safe:`.

8. `will-change` solo durante la animación (GSAP lo gestiona), nunca de forma global en CSS.

## 10. Presupuesto de rendimiento

| Métrica                                      | Presupuesto (móvil, Slow 4G simulado)                                                 |
| -------------------------------------------- | ------------------------------------------------------------------------------------- |
| LCP                                          | ≤ 2.0 s                                                                               |
| CLS                                          | ≤ 0.02                                                                                |
| INP / TBT                                    | INP ≤ 200 ms · TBT ≤ 150 ms                                                           |
| JS inicial (antes de interacción o scroll)   | ≤ 15 KB gzip                                                                          |
| JS total, con GSAP + ScrollTrigger diferidos | ≤ 60 KB gzip                                                                          |
| CSS                                          | ≤ 20 KB gzip                                                                          |
| Imagen LCP del hero                          | ≤ 120 KB (AVIF/WebP), `loading="eager"`, `fetchpriority="high"`, con `width`/`height` |
| Resto de imágenes                            | `loading="lazy"`, `decoding="async"`, `srcset` responsive, dimensiones explícitas     |
| Lighthouse (móvil)                           | Performance ≥ 95 · Accessibility 100 · Best Practices 100 · SEO 100                   |

**Cómo se garantiza (Milestone 5):**

1. **`npm run build` falla** si se supera el presupuesto estático (`scripts/check-budget.ts`): JS
   inicial (siguiendo los imports estáticos desde el HTML; los `import()` dinámicos no cuentan), JS
   total, CSS y variante más pesada de la imagen del hero.
2. **E2E `performance.spec.ts`** (proyecto `performance-mobile`, Pixel 7 con Slow 4G y CPU ×4
   emulados): LCP ≤ 2,0 s con el LCP en el hero, CLS ≤ 0,02, TBT ≤ 150 ms, que hasta `load` no
   se descarguen GSAP ni Zod, hero en AVIF ≤ 120 KB y fuentes. Se ejecuta **después** del resto y
   **en serie**, porque varios navegadores en paralelo compiten por CPU y daban falsos fallos.
   - El TBT sigue la definición de Lighthouse (tareas largas que empiezan **después del FCP**).
   - El test **valida su propio instrumento**: inyecta una tarea larga conocida y exige que se
     detecte. Las tareas lanzadas por CDP (`page.evaluate`) no cuentan como tareas de la página.
3. **`npm run audit`** (Lighthouse real, móvil y desktop) con umbrales; no está en `test:all`
   porque tarda ~1 min.

**Técnicas que sostienen las métricas:**

- **`content-visibility: auto` en las secciones bajo el fold** (`.section-deferred`): el primer
  layout solo procesa lo visible. Así bajó el TBT de Lighthouse de 110 a ~20 ms y el _render delay_
  del LCP.
- **Renderizado progresivo** (`lib/dom/deferred-sections.ts`): en tiempo ocioso las secciones se
  renderizan de verdad **una por tarea**, y GSAP arranca después, con alturas reales. Con un clic en
  un ancla interna o una URL con `#ancla`, se renderiza todo al instante para que el salto sea exacto.
  Un E2E de regresión cubre los enlaces profundos.
- El footer **no** se difiere: con `content-visibility`, axe y Lighthouse no ven su fondo oscuro y
  dan falsos fallos de contraste, y el ahorro sería mínimo.
- **Arranque de GSAP troceado** (`lib/animations/scheduler.ts`, `runInChunks`): una sección por
  tarea, sin tareas largas (bueno para TBT e INP).
- **Fuente en subconjunto** (ASCII + español): Nunito de 39,1 a 27,8 KB (antes Fraunces + Inter
  sumaban 60 KB).

**Resultados del Milestone 5** (build de producción, máquina de desarrollo):

| Medición                      | Móvil                                            | Desktop               |
| ----------------------------- | ------------------------------------------------ | --------------------- |
| Lighthouse                    | Rendimiento 98–100 · A11y 100 · BP 100 · SEO 100 | 100 · 100 · 100 · 100 |
| LCP (simulado por Lighthouse) | 1,9–2,3 s ⚠️                                     | 0,4–0,5 s             |
| LCP (E2E, Slow 4G + CPU ×4)   | ≤ 2,0 s ✔                                        | —                     |
| TBT (Lighthouse)              | 0–60 ms                                          | 0 ms                  |
| CLS                           | 0                                                | 0                     |

⚠️ El LCP simulado de Lighthouse oscila entre ejecuciones. Siempre queda dentro del umbral "bueno"
de Core Web Vitals (< 2,5 s), pero **no siempre bajo el presupuesto propio de 2,0 s**. Quitar el
`animate-ping` infinito del hero coincidió con una ligera mejora. No mejoró ni recortando fuentes (−25 KB) ni quitando
la precarga de Fraunces (probado y descartado). Siguientes palancas, si se quiere bajar: una imagen
del hero más ligera o más pequeña en móvil, o servir con HTTP/2 y Brotli en producción. El preview
local no refleja el CDN real.

**Última auditoría** (2 de diciembre de 2026, tras el rediseño del hero, la patita y los efectos del
vídeo): móvil **99 · 100 · 100 · 100** (LCP 2,2 s ⚠️, CLS 0, TBT 0 ms) y desktop **100 en todo**
(LCP 0,5 s, CLS 0, TBT 0 ms). El LCP móvil simulado sigue oscilando en torno al presupuesto de
2,0 s (ver la nota de arriba); el E2E de rendimiento (LCP ≤ 2,0 s) pasa.

**Peso del JavaScript (build de producción, gzip -9):**

| Chunk                                                       | Cuándo se descarga                             | gzip         |
| ----------------------------------------------------------- | ---------------------------------------------- | ------------ |
| Scripts inline (menú, nav, reloj, hero, carrusel) + loaders | Carga inicial                                  | ~4,4 KB      |
| `FormularioWhatsApp.client` (zod/mini)                      | Formulario a menos de 600 px o con foco        | ~6,7 KB      |
| `boot` (GSAP + ScrollTrigger + todos los efectos)           | Navegador ocioso, solo sin movimiento reducido | ~45,3 KB     |
| **Total**                                                   |                                                | **~56,4 KB** |

| CSS | Carga inicial (render-blocking) | ~10 KB |

## 11. Flujo de conversión a WhatsApp

- Campos: nombre del dueño, nombre y tipo de mascota, motivo de consulta, urgencia u horario preferido.
- Validación con **el mismo esquema Zod** en cliente y en tests. Errores accesibles (`aria-invalid`,
  `aria-describedby`, foco en el primer error, región `aria-live`).
- API de `@/lib/whatsapp` (pura, sin DOM):

  | Función                                            | Responsabilidad                                                                                                                        |
  | -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
  | `sanitizeText(s)`                                  | NFC; elimina caracteres de control, invisibles y bidi; colapsa espacios. **No trunca**.                                                |
  | `normalizePhone(s)` / `isValidPhone(s)`            | Solo dígitos E.164 (sin `+` ni `00`), de 8 a 15. Lanza `InvalidPhoneError`.                                                            |
  | `ContactFormSchema`                                | Zod: sanitiza con `.overwrite()` y **después** valida la longitud. Mensajes en español.                                                |
  | `PET_TYPES`, `URGENCY_LEVELS`, `PREFERRED_TIMES`   | Catálogos `{ value, label }` para pintar los selects o radios.                                                                         |
  | `buildWhatsAppMessage(data, { clinicName })`       | Mensaje multilínea con etiquetas en negrita; elimina los símbolos de formato de WhatsApp que escriba el usuario.                       |
  | `buildWhatsAppUrl(phone, msg?)`                    | `https://wa.me/<num>?text=<encodeURIComponent(msg)>`.                                                                                  |
  | `createWhatsAppLink(input, { phone, clinicName })` | **Punto de entrada del formulario**: `{ ok: true, url, message, data }` o `{ ok: false, errors }` (un mensaje por campo). Nunca lanza. |

- `openWhatsApp(url)` (`lib/whatsapp/open.ts`) se llama dentro de la ventana de activación del gesto
  del usuario (`submit`). Usa `window.open(url, '_blank')` y después `tab.opener = null`; no se pasa
  `noopener` en `features`, porque entonces `open` devuelve siempre `null` y no se detectaría el
  bloqueo. Si se bloquea, hace `location.href = url`. Solo admite `https://wa.me/`.
- **Carga diferida del controlador**: el script inline del formulario (~1 KB) descarga
  `FormularioWhatsApp.client.ts` (con `zod/mini`, ~7 KB gzip) cuando el formulario está a menos de 600 px
  del viewport o recibe foco. El `submit` espera esa carga si aún no ha terminado.
- Feedback accesible: errores por campo (`aria-invalid` + `aria-describedby`), foco en el primer
  error, resumen y éxito en `role="status"`, y enlace de respaldo "Abrir WhatsApp". Tras el primer
  envío, la validación se actualiza en vivo.
- Sin backend ni almacenamiento de datos personales.

## 12. Metodología: TDD obligatorio

**Regla:** no se escribe lógica de negocio, utilidades ni comportamiento interactivo sin un test que
falle antes.

1. **Rojo:** escribe el test (Vitest para lógica pura y esquemas; Playwright para flujos) y
   comprueba que **falla por el motivo correcto**.
2. **Verde:** escribe el código mínimo para que pase.
3. **Refactor:** limpia el código con los tests en verde.

- Vitest cubre `src/lib/**` y `src/data/**`. Umbral de cobertura: 90 % de líneas, funciones y
  sentencias y 85 % de ramas (en `vitest.config.ts`). `lib/animations` se prueba con un GSAP falso
  en happy-dom (`// @vitest-environment happy-dom`, helper `tests/unit/animations/fake-gsap.ts`),
  salvo `boot.ts`, que se cubre en E2E con el GSAP real.
- Playwright (proyectos `desktop-chromium`, `mobile-chromium` y `performance-mobile`):

  | Spec                  | Cubre                                                                                                                                                                                                  |
  | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
  | `smoke.spec.ts`       | 200, idioma, metadatos base, sin errores de consola, sin scroll horizontal                                                                                                                             |
  | `seo.spec.ts`         | JSON-LD `VeterinaryCare`, canonical, Open Graph, Twitter, imagen OG servida                                                                                                                            |
  | `landing.spec.ts`     | Orden de secciones, imágenes (lazy, AVIF/WebP), navegación, tono del nav por sección, enlaces profundos, formulario → WhatsApp (pestaña nueva y fallback), carrusel                                    |
  | `animations.spec.ts`  | Movimiento reducido (sin GSAP), hero intacto, entradas, parallax, marquee, progreso, CLS                                                                                                               |
  | `a11y.spec.ts`        | axe-core **WCAG 2.2 AA sin violaciones de ningún nivel** (página, formulario con errores, menú móvil), landmarks, encabezados, teclado (skip link, foco visible, formulario completo solo con teclado) |
  | `responsive.spec.ts`  | 320 a 1920 px: sin scroll horizontal, navegación correcta por breakpoint, CTA visible                                                                                                                  |
  | `performance.spec.ts` | Presupuesto de rendimiento (ver §10)                                                                                                                                                                   |

- Los tests de axe usan `reducedMotion: 'reduce'` para medir contrastes con el DOM estable, sin
  elementos a mitad de animación.
- **Definition of Done** de cualquier cambio: `npm run test:all` en verde, `npm run format:check` sin
  diferencias y este documento actualizado si cambió una regla.

## 13. Registro de decisiones (ADR breve)

| Fecha      | Decisión                                           | Motivo                                                                                                                                                                                                                                   |
| ---------- | -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-01 | Astro 7 + Node 26 LTS                              | Se pasó de Astro 6 a 7 (con Node 26.14 vía nvm) para cerrar avisos críticos de `npm audit`.                                                                                                                                              |
| 2026-12-01 | TypeScript 6, no 7                                 | `@astrojs/check` solo admite TS `^5 \|\| ^6`.                                                                                                                                                                                            |
| 2026-12-01 | Tailwind v4 CSS-first                              | Tokens en `@theme`, sin archivo de configuración JS.                                                                                                                                                                                     |
| 2026-12-01 | E2E contra el build de producción                  | Mide el HTML/JS real que recibe el usuario.                                                                                                                                                                                              |
| 2026-12-01 | E2E en el puerto 4322, sin reutilizar servidor     | Con 4321 + `reuseExistingServer`, los tests corrían contra un `npm run dev` abierto.                                                                                                                                                     |
| 2026-12-01 | `zod/mini` en el esquema del formulario            | Es el único esquema que llega al cliente: 24 KB → 6,7 KB gzip, para cumplir el presupuesto de 60 KB.                                                                                                                                     |
| 2026-12-01 | GSAP inyectado en las funciones de sección         | Permite testear la coreografía y la regla GPU-only con un GSAP falso en Vitest + happy-dom.                                                                                                                                              |
| 2026-12-01 | Sin GSAP con movimiento reducido                   | Además de `gsap.matchMedia`, el loader ni descarga el chunk: 0 KB para esos usuarios.                                                                                                                                                    |
| 2026-12-01 | Titulares divididos en build, sin SplitText        | Las palabras se generan en el HTML estático: 0 KB extra, sin reflow al dividir en el cliente.                                                                                                                                            |
| 2026-12-01 | Salida del hero montada tras el primer scroll      | Permite un efecto cinematográfico sin tocar el LCP ni escribir estilos en el hero durante la carga.                                                                                                                                      |
| 2026-12-01 | Paleta Pino & Coral                                | Requisito: no reutilizar la paleta ámbar/marrón de la referencia.                                                                                                                                                                        |
| 2026-12-01 | Sin frameworks de UI en cliente                    | El JS mínimo se escribe con `<script>` de Astro en TS.                                                                                                                                                                                   |
| 2026-12-01 | Sanitizar sin truncar                              | Truncar en silencio ocultaría el error al usuario: el esquema valida la longitud y avisa.                                                                                                                                                |
| 2026-12-01 | Imágenes de datos por clave                        | Los datos se validan y testean en Node sin depender de `astro:assets`.                                                                                                                                                                   |
| 2026-12-01 | Imagen OG generada con sharp                       | Provisional, coherente con la marca y regenerable con `npm run og:image`.                                                                                                                                                                |
| 2026-12-01 | Menú móvil con Popover API                         | Abre, cierra, Esc y light dismiss sin JS; un script mínimo sincroniza `aria-expanded`.                                                                                                                                                   |
| 2026-12-01 | Controlador del formulario diferido                | Zod (~24 KB gzip) fuera del JS inicial; se precarga al acercarse al formulario.                                                                                                                                                          |
| 2026-12-01 | Fotos CC0 vía Openverse                            | Licencia libre verificable y descarga permitida; Unsplash bloquea las descargas automatizadas.                                                                                                                                           |
| 2026-12-01 | Botón flotante de WhatsApp                         | CTA persistente sin navbar sticky (menos JS y sin cambios de layout al hacer scroll).                                                                                                                                                    |
| 2026-12-01 | `content-visibility` + renderizado progresivo      | Mejor TBT y LCP sin romper anclas ni ScrollTrigger (sin render progresivo, ambos fallaban).                                                                                                                                              |
| 2026-12-01 | Presupuesto estático dentro de `npm run build`     | Un exceso de peso se detecta antes de desplegar, no en producción.                                                                                                                                                                       |
| 2026-12-01 | Proyecto Playwright de rendimiento en serie        | La contención de CPU entre navegadores paralelos inflaba el TBT y daba falsos fallos.                                                                                                                                                    |
| 2026-12-01 | Scripts en TypeScript ejecutados por Node          | Node ≥ 22.18 elimina tipos de forma nativa: sin compilar ni `tsx`, y se testean con Vitest.                                                                                                                                              |
| 2026-12-01 | Coreografía "landing cuidada"                      | Petición del cliente: ≤ 0,7 s, power2/3.out, sin rebotes ni bucles; el marquee pasa a ir ligado al scroll (opción A).                                                                                                                    |
| 2026-12-01 | Hovers en CSS y micro-animaciones con WAAPI        | Sin coste de JS ni dependencia de que GSAP haya cargado; siguen respetando el movimiento reducido.                                                                                                                                       |
| 2026-12-01 | URL del sitio desde el entorno del hosting         | Con el dominio de ejemplo fijo, og:image no existía y WhatsApp o Facebook no mostraban la imagen.                                                                                                                                        |
| 2026-12-01 | Volver arriba flotante sobre WhatsApp              | Petición del cliente: patrón clásico, siempre a mano, oculto mientras se ve el hero.                                                                                                                                                     |
| 2026-12-01 | Carruseles con `tabindex="0"` y nombre             | WCAG 2.1.1: las regiones con scroll deben ser alcanzables y desplazables con teclado (axe).                                                                                                                                              |
| 2026-12-02 | Nav fijo que cambia de tono por sección            | Petición del cliente (vídeo de referencia). IntersectionObserver con una línea de 1 px: sin escuchar `scroll`.                                                                                                                           |
| 2026-12-02 | Transición del hero con sticky + patita            | Petición del cliente (vídeos). Sticky en CSS en vez del `pin` de ScrollTrigger: el pin-spacer se insertaría en JS y movería el layout (CLS). El acercamiento hasta llenar la pantalla se descartó: la foto se pixelaba. Solo escritorio. |
| 2026-12-02 | Nav y hero con el diseño de la referencia          | Petición del cliente (captura). Menú desplegable también en escritorio; reloj de la clínica; perro recortado delante de la marca.                                                                                                        |
| 2026-12-02 | Patita también en móvil (sticky anclado abajo)     | Petición del cliente. Sustituye a la salida suave de móvil; la altura medida solo afecta al pintado (sin CLS).                                                                                                                           |
| 2026-12-02 | Respaldo de fuente por grupo de pesos              | El titular en Black reflowaba al llegar Nunito (CLS intermitente). Ahora un E2E con la fuente retrasada lo comprueba.                                                                                                                    |
| 2026-12-02 | Efectos del vídeo en Servicios, Equipo y Opiniones | Petición del cliente. Fotos que se suceden, letras que se juntan y lista de nombres; todo ligado al scroll y también en móvil.                                                                                                           |
| 2026-12-02 | Fotos de servicios coherentes con su título        | 12 fotos CC0 o de dominio público de Openverse (ver CREDITS.md); provisionales hasta tener las de la clínica.                                                                                                                            |
| 2026-12-02 | Servicios con foto fija + parallax                 | Petición del cliente: la foto no cambia; se anima su posición y su entrada. Se borraron las 8 fotos sobrantes.                                                                                                                           |
| 2026-12-02 | Marquee en bucle infinito con CSS                  | Petición del cliente; sustituye a la opción A (ligado al scroll). Única excepción a "ninguna animación infinita".                                                                                                                        |
| 2026-12-02 | Manifiesto cinético con `xPercent` + scrub         | Petición del cliente (vídeo de referencia). Se descartó el texto que pasa de gris a negro: el gris tenue no llega a AA.                                                                                                                  |
| 2026-12-02 | Nunito en lugar de Fraunces + Inter                | Petición del cliente (misma fuente que el vídeo). Una sola fuente: −32 KB de fuentes y una petición menos.                                                                                                                               |

## 14. Git

- Rama principal `main`; remoto `origin` → `github.com/danilokosam/veterinary-landing`.
- Commits pequeños y descriptivos (en el estilo de Conventional Commits: `feat:`, `test:`, `chore:`, `docs:`).
- Nunca se suben `.env`, `dist/`, `coverage/`, `reports/` ni los reportes de Playwright.
- El commit va **encadenado con `&&`** tras `format:check`, `test:coverage` y `test:all`: si falla
  un control, no hay commit.

## 15. Checklist antes de publicar

- [ ] Datos reales en `src/data/` (`clinic.ts`, `team.ts`, `testimonials.ts`, `site.ts`): nombre,
      **número de WhatsApp**, dirección, coordenadas, horarios, redes y reseñas verificables.
- [ ] Fotos reales de la clínica y del equipo en `src/assets/images/` (mismas claves), y
      `CREDITS.md` actualizado. La de la especialista (340 px) es la que más urge sustituir.
- [ ] Dominio definitivo: `PUBLIC_SITE_URL` en el hosting (canonical, imagen OG, sitemap, robots y
      JSON-LD). En Vercel, Netlify o Cloudflare se detecta solo si no hay dominio propio.
- [ ] Tras publicar, refrescar la vista previa en el depurador de Facebook (WhatsApp usa la misma caché).
- [ ] `npm run og:image` y `npm run icons` con el nombre real (o una imagen OG con fotografía).
- [ ] Regenerar las capturas de `docs/` con los datos reales (`npm run docs:screenshots`).
- [ ] Si los nuevos textos usan glifos fuera del subconjunto, el test de fuentes lo indica: añadirlos
      a `SUBSET_CHARS` y ejecutar `npm run fonts:subset`.
- [ ] `npm run test:all` y `npm run audit` en verde.
- [ ] Hosting estático con HTTP/2 o 3, Brotli y caché larga para `/_astro/*` (los nombres llevan hash).
- [ ] Validar el JSON-LD con la prueba de resultados enriquecidos de Google y dar de alta el sitio
      en Search Console y Google Business Profile.
