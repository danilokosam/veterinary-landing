# veterinary-landing

Landing page de alto rendimiento para una clínica veterinaria, con conversión directa a WhatsApp.

**Stack:** Astro (SSG) · Tailwind CSS v4 · TypeScript estricto · Zod · GSAP + ScrollTrigger · Vitest · Playwright

> 📘 **La documentación completa vive en [`CLAUDE.md`](./CLAUDE.md)**: objetivo, arquitectura, reglas
> de estilos, SEO, rendimiento, animaciones y la metodología TDD. Léelo antes de contribuir.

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

Estado actual: Lighthouse 98–99 / 100 / 100 / 100 en móvil y 100 en todo en desktop; JS inicial
~3 KB gzip. Antes de publicar, revisa la **checklist de `CLAUDE.md` §15** (datos y fotos reales,
dominio…).

Requiere Node.js 26 LTS (`nvm use` lee `.nvmrc`). Mínimo soportado: `>=22.23.4`.
