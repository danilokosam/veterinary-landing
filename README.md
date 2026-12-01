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
npm test            # tests unitarios (Vitest)
npm run test:e2e    # tests E2E (Playwright, contra el build de producción)
npm run test:all    # check de tipos + unit + e2e
```

Requiere Node.js 26 LTS (`nvm use` lee `.nvmrc`). Mínimo soportado: `>=22.23.4`.
