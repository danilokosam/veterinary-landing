/**
 * URL absoluta del sitio, usada para canonical, og:image, sitemap, robots.txt y JSON-LD.
 *
 * Orden de prioridad:
 *   1. PUBLIC_SITE_URL: dominio definitivo (configurar en el hosting al publicar).
 *   2. Variables que el propio hosting inyecta en el build:
 *      Vercel (VERCEL_PROJECT_PRODUCTION_URL, VERCEL_URL), Netlify (URL) y
 *      Cloudflare Pages (CF_PAGES_URL).
 *   3. FALLBACK_SITE_URL (dominio de ejemplo, solo para desarrollo y tests).
 *
 * Sin esto, og:image apuntaba al dominio de ejemplo y WhatsApp o Facebook no podían
 * descargar la imagen de previsualización.
 */
export const FALLBACK_SITE_URL = 'https://www.tu-veterinaria.com/';

export type SiteEnv = Partial<
  Record<
    'PUBLIC_SITE_URL' | 'VERCEL_PROJECT_PRODUCTION_URL' | 'VERCEL_URL' | 'URL' | 'CF_PAGES_URL',
    string | undefined
  >
>;

function toHttpsUrl(value: string | undefined): string | undefined {
  const raw = value?.trim();
  if (!raw) return undefined;
  try {
    const url = new URL(/^https?:\/\//.test(raw) ? raw : `https://${raw}`);
    if (!url.hostname.includes('.')) return undefined;
    url.protocol = 'https:';
    return url.href.endsWith('/') ? url.href : `${url.href}/`;
  } catch {
    return undefined;
  }
}

export function resolveSiteUrl(env: SiteEnv): string {
  const candidates = [
    env.PUBLIC_SITE_URL,
    env.VERCEL_PROJECT_PRODUCTION_URL,
    env.VERCEL_URL,
    env.URL,
    env.CF_PAGES_URL,
  ];
  for (const candidate of candidates) {
    const url = toHttpsUrl(candidate);
    if (url) return url;
  }
  return FALLBACK_SITE_URL;
}
