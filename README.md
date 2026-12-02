# veterinary-landing

Landing page de alto rendimiento para una clínica veterinaria, con conversión directa a WhatsApp.

| Escritorio                                                                                                                                                                                                                                       | Móvil                                                                                                                                                       |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| <img src="docs/landing-hero.jpg" alt="Hero en escritorio: menú con la hora de Madrid, palabra gigante HUELLA detrás de un golden retriever recortado, titular con botones de cita por WhatsApp y tarjeta de veterinario de guardia" width="620"> | <img src="docs/landing-hero-mobile.jpg" alt="Hero en móvil: titular y botones de cita arriba, y debajo la palabra HUELLA con el perro delante" width="220"> |

**Stack:** Astro (SSG) · Tailwind CSS v4 · TypeScript estricto · Zod · GSAP + ScrollTrigger · Vitest · Playwright · fuente Nunito (self-hosted)

> 📘 **La documentación completa vive en [`CLAUDE.md`](./CLAUDE.md)**: objetivo, arquitectura, reglas
> de estilos, SEO, rendimiento, animaciones y la metodología TDD. Léelo antes de contribuir.

## Lo que incluye

- **Nav fijo** que cambia de color según la sección que tiene debajo, con la hora de la clínica y
  accesos directos a WhatsApp y a la cita.
- **Hero** con la marca en grande detrás del perro recortado y una **transición con una patita**
  que crece hasta llevarte a Servicios (también en móvil).
- **Efectos ligados al scroll** inspirados en webs de premio: manifiesto con palabras gigantes,
  fotos con parallax, el nombre de la especialista que se arma letra a letra, la foto que se
  destapa y una lista de opiniones que se recorre sola. La banda de mascotas avanza en bucle.
- **Formulario → WhatsApp** con validación accesible, sin backend ni datos guardados.
- Todo respeta **"reducir movimiento"**: con esa opción el contenido queda estático.

## Capturas

| Escritorio (página completa)                                                          | Móvil (página completa)                                                         |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| <img src="docs/landing-desktop.jpg" alt="Landing completa en escritorio" width="480"> | <img src="docs/landing-mobile.jpg" alt="Landing completa en móvil" width="220"> |

> Datos, textos y fotos son **de ejemplo** (fotos CC0 o de dominio público, ver
> `src/assets/images/CREDITS.md`). Las capturas se generan con `npm run docs:screenshots`, con el
> movimiento reducido activado para que todo el contenido salga estático.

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
npm run docs:screenshots # regenera las capturas de este README (docs/)
```

Estado actual (2 de diciembre de 2026): Lighthouse **99 / 100 / 100 / 100** en móvil y **100 en
todo** en desktop, CLS 0 y TBT 0 ms; JS inicial ~4,4 KB gzip (GSAP se descarga después, en diferido). Antes de publicar, revisa la **checklist de `CLAUDE.md` §15** (datos y fotos reales,
dominio…).

## Publicar

Al desplegar en **Vercel, Netlify o Cloudflare Pages**, la URL del sitio (canonical, imagen al
compartir en WhatsApp o Facebook, sitemap y `robots.txt`) se toma automáticamente del entorno del
hosting. Con dominio propio, define `PUBLIC_SITE_URL=https://tu-dominio.com` en el hosting.
WhatsApp y Facebook guardan en caché la vista previa: tras corregirla, fuerza la actualización con el
[depurador de Facebook](https://developers.facebook.com/tools/debug/).

Requiere Node.js 26 LTS (`nvm use` lee `.nvmrc`). Mínimo soportado: `>=22.23.4`.
