# veterinary-landing

Landing page de alto rendimiento para una clínica veterinaria, con conversión directa a WhatsApp.

![Landing de la Clínica Veterinaria Huella Viva: hero con titular serif, foto de un golden retriever en un marco en arco y botones de cita por WhatsApp](docs/landing-hero.jpg)

**Stack:** Astro (SSG) · Tailwind CSS v4 · TypeScript estricto · Zod · GSAP + ScrollTrigger · Vitest · Playwright

> 📘 **La documentación completa vive en [`CLAUDE.md`](./CLAUDE.md)**: objetivo, arquitectura, reglas
> de estilos, SEO, rendimiento, animaciones y la metodología TDD. Léelo antes de contribuir.

## Capturas

| Escritorio (página completa)                                                          | Móvil (página completa)                                                         |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| <img src="docs/landing-desktop.jpg" alt="Landing completa en escritorio" width="480"> | <img src="docs/landing-mobile.jpg" alt="Landing completa en móvil" width="220"> |

> Datos, textos y fotos son **de ejemplo** (fotos CC0, ver `src/assets/images/CREDITS.md`).
> Las capturas se toman con el movimiento reducido activado, para que todo el contenido salga estático.

## Inicio rápido

```bash
npm install
npm run playwright:install   # solo la primera vez
npm run dev                  # http://localhost:4321
```

## Calidad

```bash
npm test                 # tests unitarios (Vitest)
npm run test:e2e         # E2E, accesibilidad (axe), responsive y rendimiento (Playwright)
npm run test:all         # check de tipos + unit + e2e  ← antes de cada commit
npm run build            # build + presupuesto de rendimiento (falla si se supera)
npm run audit            # build + Lighthouse móvil y desktop con umbrales → reports/
```

Estado actual: Lighthouse 98–100 / 100 / 100 / 100 en móvil y 100 en todo en desktop; JS inicial
~3 KB gzip. Antes de publicar, revisa la **checklist de `CLAUDE.md` §15** (datos y fotos reales,
dominio…).

## Publicar

Al desplegar en **Vercel, Netlify o Cloudflare Pages**, la URL del sitio (canonical, imagen al
compartir en WhatsApp o Facebook, sitemap y `robots.txt`) se toma automáticamente del entorno del
hosting. Con dominio propio, define `PUBLIC_SITE_URL=https://tu-dominio.com` en el hosting.
WhatsApp y Facebook guardan en caché la vista previa: tras corregirla, fuerza la actualización con el
[depurador de Facebook](https://developers.facebook.com/tools/debug/).

Requiere Node.js 26 LTS (`nvm use` lee `.nvmrc`). Mínimo soportado: `>=22.23.4`.
