// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { resolveSiteUrl } from './src/lib/seo/site-url.ts';

// PUBLIC_SITE_URL o, si no existe, el dominio que inyecta el hosting (Vercel/Netlify/Cloudflare).
const site = resolveSiteUrl(process.env);

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'ignore',
  compressHTML: true,
  build: {
    // CSS crítico pequeño se inlinea para evitar una petición bloqueante extra.
    inlineStylesheets: 'auto',
  },
  // Sin prefetch global: cero JS no solicitado. Se activa por enlace si se necesita.
  prefetch: false,
  integrations: [sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
});
