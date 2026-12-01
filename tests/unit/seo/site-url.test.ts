import { describe, expect, it } from 'vitest';
import { FALLBACK_SITE_URL, resolveSiteUrl } from '@/lib/seo/site-url';

describe('resolveSiteUrl (URL absoluta para canonical, og:image, sitemap y JSON-LD)', () => {
  it('prioriza PUBLIC_SITE_URL (dominio definitivo) y la normaliza con / final', () => {
    expect(
      resolveSiteUrl({ PUBLIC_SITE_URL: 'https://www.huellaviva.es', VERCEL_URL: 'x.vercel.app' }),
    ).toBe('https://www.huellaviva.es/');
  });

  it('en Vercel usa el dominio de producción del proyecto y, si no, el del despliegue', () => {
    expect(
      resolveSiteUrl({
        VERCEL_PROJECT_PRODUCTION_URL: 'veterinary-landing.vercel.app',
        VERCEL_URL: 'veterinary-landing-abc123.vercel.app',
      }),
    ).toBe('https://veterinary-landing.vercel.app/');
    expect(resolveSiteUrl({ VERCEL_URL: 'veterinary-landing-abc123.vercel.app' })).toBe(
      'https://veterinary-landing-abc123.vercel.app/',
    );
  });

  it('en Netlify usa URL y en Cloudflare Pages CF_PAGES_URL', () => {
    expect(resolveSiteUrl({ URL: 'https://huella-viva.netlify.app' })).toBe(
      'https://huella-viva.netlify.app/',
    );
    expect(resolveSiteUrl({ CF_PAGES_URL: 'https://huella-viva.pages.dev' })).toBe(
      'https://huella-viva.pages.dev/',
    );
  });

  it('sin entorno de despliegue usa el dominio de ejemplo', () => {
    expect(resolveSiteUrl({})).toBe(FALLBACK_SITE_URL);
  });

  it('ignora valores vacíos o que no son URLs válidas', () => {
    expect(resolveSiteUrl({ PUBLIC_SITE_URL: '  ', URL: 'no es una url' })).toBe(FALLBACK_SITE_URL);
  });

  it('fuerza https (las redes sociales no muestran imágenes servidas por http)', () => {
    expect(resolveSiteUrl({ PUBLIC_SITE_URL: 'http://huellaviva.es' })).toBe(
      'https://huellaviva.es/',
    );
  });
});
