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

| #   | Milestone                                                                                      | Estado       |
| --- | ---------------------------------------------------------------------------------------------- | ------------ |
| 1   | Base y documentación (Astro + Tailwind + TS + Vitest + Playwright, estructura, este archivo)   | ✅ Hecho     |
| 2   | TDD core y datos: esquemas Zod, datos de la clínica, JSON-LD `VeterinaryCare`, módulo WhatsApp | ✅ Hecho     |
| 3   | UI estática y responsive de todas las secciones, con imágenes y fuentes optimizadas            | ⏳ Pendiente |
| 4   | Animaciones GSAP + ScrollTrigger dentro del presupuesto de rendimiento                         | ⏳ Pendiente |
| 5   | E2E completos, accesibilidad, auditoría de rendimiento y cierre de este documento              | ⏳ Pendiente |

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
npm run build               # astro check (tipos) + build estático en dist/
npm run preview             # sirve dist/ en :4321

npm run check               # chequeo de tipos de .astro y .ts
npm test                    # Vitest (una pasada)
npm run test:watch          # Vitest en modo watch (bucle TDD)
npm run test:coverage       # cobertura (umbrales en vitest.config.ts)
npm run test:e2e            # Playwright: hace build + preview automáticamente
npm run test:e2e:ui         # Playwright en modo UI
npm run test:all            # check + unit + e2e  ← debe pasar antes de cada commit
npm run format              # Prettier
npm run og:image            # regenera public/og-image.png (1200×630) con sharp
```

## 5. Estructura de carpetas

```
.
├── CLAUDE.md                  # este documento
├── example-landing/landing.png  # referencia visual local (ignorada por git): estructura, NO paleta
├── public/                    # estáticos servidos tal cual (favicon, robots.txt, og-image)
├── src/
│   ├── assets/images/         # imágenes procesadas por astro:assets (AVIF/WebP, srcset)
│   ├── components/
│   │   ├── ui/                # primitivos sin lógica de negocio: Button, Badge, Container, Input…
│   │   └── sections/          # bloques de página: Navbar, Hero, FranjaDestacados, PasosAtencion,
│   │                          #   EquipoVeterinario, Testimonios, FormularioWhatsApp, Footer
│   ├── data/                  # datos tipados + esquemas Zod (clínica, servicios, pasos, testimonios)
│   ├── layouts/               # BaseLayout (html, head, SEO)
│   ├── lib/
│   │   ├── whatsapp/          # lógica PURA: sanitizar, validar, formatear mensaje, construir URL
│   │   ├── animations/        # init de GSAP por sección + limpieza con gsap.context()
│   │   └── seo/               # builders puros de metadatos y JSON-LD
│   ├── pages/                 # rutas (hoy solo index.astro)
│   └── styles/global.css      # tokens de diseño (@theme) y capa base
├── tests/
│   ├── unit/                  # Vitest — *.test.ts
│   └── e2e/                   # Playwright — *.spec.ts
└── scripts/                   # scripts de auditoría (p. ej. presupuesto de bundle, Milestone 5)
```

## 6. Reglas de arquitectura

1. **Dependencias de dirección única:** `pages → sections → ui`, y todo puede importar `lib` y `data`.
   `ui` nunca importa `sections`; `lib` **nunca** importa componentes ni toca el DOM, salvo
   `lib/animations`, que es la única capa de `lib` que toca el DOM.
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
- Las imágenes se referencian con **claves** (`image: 'gato-atigrado'`) que se resuelven en el
  Milestone 3 contra un registro de `src/assets/images`; así los datos siguen siendo testeables en Node.
- `SECTION_IDS` (`navigation.ts`) es la fuente de verdad de los ids de sección y las anclas.

## 7. Diseño y estilos

### Referencia visual

`example-landing/landing.png` (solo local, en `.gitignore`) define la **estructura y la jerarquía**, no los colores:
hero oscuro a pantalla completa con titular serif + foto protagonista → franja de color con
tarjetas de mascotas/servicios → "pasos" en 4 columnas con icono y número → bloque de
especialista con foto recortada y formas decorativas → testimonio sobre fondo oscuro → footer
de 3 columnas (sobre nosotros, contacto, enlaces).

### Paleta "Pino & Coral" (deliberadamente distinta del ámbar/marrón de la referencia)

| Token                    | Hex                   | Uso                                                                     |
| ------------------------ | --------------------- | ----------------------------------------------------------------------- |
| `pine-950` / `pine-900`  | `#0b1f1c` / `#10302b` | Fondos oscuros: hero, testimonios, footer                               |
| `pine-700`               | `#1d5a4f`             | Texto de acento sobre claro, iconos                                     |
| `pine-200` / `pine-100`  | `#cfe3dc` / `#e4f0eb` | Texto secundario sobre oscuro / superficies suaves                      |
| `coral-500`              | `#f2704f`             | CTA primario (con texto `pine-950`), franja destacada, números de pasos |
| `coral-700`              | `#b8411f`             | Enlaces y acentos sobre fondo claro; CTA con texto blanco               |
| `cream-50` / `cream-100` | `#fbf8f3` / `#f3ede2` | Fondos claros                                                           |
| `ink` / `muted`          | `#1b2422` / `#56635f` | Texto principal / secundario                                            |
| `whatsapp`               | `#25d366`             | **Solo** el icono o indicador de WhatsApp, nunca como fondo de texto    |

**Contrastes verificados (WCAG AA ≥ 4.5:1):** `pine-950` sobre `coral-500` = 5.87 · blanco sobre
`coral-700` = 5.51 · blanco sobre `pine-900` = 14.19 · `ink` sobre `cream-50` = 14.99 · `muted` sobre
`cream-50` = 5.92 · `coral-700` sobre `cream-50` = 5.20 · `pine-200` sobre `pine-900` = 10.59.
🚫 **Nunca** texto blanco sobre `coral-500` (no llega a AA).

### Tipografía

- `font-display` → **Fraunces Variable** (serif, titulares, eco del estilo de la referencia).
- `font-sans` → **Inter Variable** (texto y UI).
- Fuentes **self-hosted** (woff2, subset latin), `font-display: swap`, solo se **precarga** la fuente
  del titular del hero. Fallbacks métricos para minimizar el CLS. Nada de Google Fonts por CDN.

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
- Imagen OG provisional: `public/og-image.png`, generada con `npm run og:image`.
- Un único `<h1>` por página; jerarquía de encabezados sin saltos.
- `sitemap-index.xml` (automático) y `robots.txt`.
- Imágenes con `alt` descriptivo y en español.

## 9. Animaciones GSAP: reglas estrictas

**Solo se animan `transform` (`x`, `y`, `scale`, `rotation`) y `opacity`.**
🚫 Prohibido animar `width`, `height`, `top`, `left`, `right`, `bottom`, `margin`, `padding`,
`box-shadow` o `filter` (generan layout o paint).

1. **El LCP es sagrado:** el titular, el texto y la imagen del Hero **nunca** se ocultan
   (`opacity: 0`, `visibility: hidden`, `autoAlpha`) esperando a JS. El contenido above the fold se
   ve en el HTML estático. Como mucho, se animan decoraciones del hero que no sean candidatas a LCP.
2. **Sin FOUC ni CLS:** el estado inicial oculto se aplica **desde JS** (`gsap.from` / `fromTo`) y
   solo cuando la sección está por debajo del fold. Si JS falla, el contenido queda visible.
3. **Carga diferida:** GSAP se importa dinámicamente (`await import('gsap')`) tras `requestIdleCallback`
   o el primer scroll, nunca en el bundle crítico. Solo se registra `ScrollTrigger`.
4. **Ciclo de vida:** cada sección expone `init<Seccion>(root): () => void` en `src/lib/animations/`,
   envuelto en `gsap.context()` y devolviendo `ctx.revert()` para la limpieza.
5. **Accesibilidad:** todo pasa por `gsap.matchMedia()` con
   `(prefers-reduced-motion: no-preference)`. Con `reduce` no hay desplazamientos ni parallax; como
   mucho, fundidos de opacidad de ≤ 200 ms o directamente el estado final.
6. **Coreografía acordada:**
   - Franja de destacados: `y: 24 → 0`, `opacity 0 → 1`, `stagger: 0.08`, `ScrollTrigger once: true`.
   - Pasos (4 columnas): números e iconos con `scale: 0.94 → 1` en secuencia y luego el texto.
   - Equipo/especialista: parallax `scrub: 0.5` **solo en las formas decorativas**; la foto, fija.
   - Testimonios y formulario: entrada suave con `once: true`; **nunca** `pointer-events: none` ni
     bloqueo de inputs durante la animación.
7. `will-change` solo durante la animación (GSAP lo gestiona), nunca de forma global en CSS.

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

El Milestone 5 añade comprobaciones automáticas (Playwright + PerformanceObserver para CLS/LCP y un
script de tamaño de bundle en `scripts/`) que **rompen el build** si se supera el presupuesto.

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

- Apertura **síncrona dentro del handler del `submit`** (evita bloqueadores de pop-ups en móvil),
  con `window.open(url, '_blank', 'noopener,noreferrer')` y, si devuelve `null`, `location.href = url`.
- Feedback visual claro: estado de envío, confirmación y enlace de respaldo "Abrir WhatsApp".
- Sin backend ni almacenamiento de datos personales.

## 12. Metodología: TDD obligatorio

**Regla:** no se escribe lógica de negocio, utilidades ni comportamiento interactivo sin un test que
falle antes.

1. **Rojo:** escribe el test (Vitest para lógica pura y esquemas; Playwright para flujos) y
   comprueba que **falla por el motivo correcto**.
2. **Verde:** escribe el código mínimo para que pase.
3. **Refactor:** limpia el código con los tests en verde.

- Vitest cubre `src/lib/**` y `src/data/**`. Umbral de cobertura: 90 % de líneas, funciones y
  sentencias y 85 % de ramas (en `vitest.config.ts`). `lib/animations` se valida por E2E.
- Playwright cubre: el flujo formulario → URL de WhatsApp (interceptando `window.open`), la
  navegación móvil, la ausencia de errores de consola, axe-core sin violaciones serias o críticas,
  la ausencia de scroll horizontal, `prefers-reduced-motion` y el presupuesto de CLS, LCP y JS.
- **Definition of Done** de cualquier cambio: `npm run test:all` en verde, `npm run format:check` sin
  diferencias y este documento actualizado si cambió una regla.

## 13. Registro de decisiones (ADR breve)

| Fecha      | Decisión                          | Motivo                                                                                      |
| ---------- | --------------------------------- | ------------------------------------------------------------------------------------------- |
| 2026-12-01 | Astro 7 + Node 26 LTS             | Se pasó de Astro 6 a 7 (con Node 26.14 vía nvm) para cerrar avisos críticos de `npm audit`. |
| 2026-12-01 | TypeScript 6, no 7                | `@astrojs/check` solo admite TS `^5 \|\| ^6`.                                               |
| 2026-12-01 | Tailwind v4 CSS-first             | Tokens en `@theme`, sin archivo de configuración JS.                                        |
| 2026-12-01 | E2E contra el build de producción | Mide el HTML/JS real que recibe el usuario.                                                 |
| 2026-12-01 | Paleta Pino & Coral               | Requisito: no reutilizar la paleta ámbar/marrón de la referencia.                           |
| 2026-12-01 | Sin frameworks de UI en cliente   | El JS mínimo se escribe con `<script>` de Astro en TS.                                      |
| 2026-12-01 | Sanitizar sin truncar             | Truncar en silencio ocultaría el error al usuario: el esquema valida la longitud y avisa.   |
| 2026-12-01 | Imágenes de datos por clave       | Los datos se validan y testean en Node sin depender de `astro:assets`.                      |
| 2026-12-01 | Imagen OG generada con sharp      | Provisional, coherente con la marca y regenerable con `npm run og:image`.                   |

## 14. Git

- Rama principal `main`; remoto `origin` → `github.com/danilokosam/veterinary-landing`.
- Commits pequeños y descriptivos (en el estilo de Conventional Commits: `feat:`, `test:`, `chore:`, `docs:`).
- Nunca se suben `.env`, `dist/`, `coverage/` ni los reportes de Playwright.
