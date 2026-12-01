import { expect, test } from '@playwright/test';

test.describe('SEO local', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('publica JSON-LD VeterinaryCare válido', async ({ page }) => {
    const raw = await page.locator('script[type="application/ld+json"]').first().textContent();
    const data = JSON.parse(raw ?? '{}') as Record<string, unknown>;
    expect(data['@context']).toBe('https://schema.org');
    expect(data['@type']).toBe('VeterinaryCare');
    expect(data['name']).toBeTruthy();
    expect(data['telephone']).toMatch(/^\+\d{8,15}$/);
  });

  test('incluye canonical, Open Graph y Twitter Card con URLs absolutas', async ({ page }) => {
    const attr = (selector: string, name = 'content') => page.locator(selector).getAttribute(name);
    expect(await attr('link[rel="canonical"]', 'href')).toMatch(/^https:\/\//);
    expect(await attr('meta[property="og:type"]')).toBe('website');
    expect(await attr('meta[property="og:locale"]')).toBe('es_ES');
    expect(await attr('meta[property="og:title"]')).toBeTruthy();
    expect(await attr('meta[property="og:image"]')).toMatch(/^https:\/\/.+\.png$/);
    expect(await attr('meta[name="twitter:card"]')).toBe('summary_large_image');
  });

  test('la imagen Open Graph existe', async ({ page, request }) => {
    const ogImage = await page.locator('meta[property="og:image"]').getAttribute('content');
    const { pathname } = new URL(ogImage ?? '');
    const response = await request.get(pathname);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('image/png');
  });

  test('la imagen OG declara tipo, URL segura y dimensiones (requisitos de WhatsApp y Facebook)', async ({
    page,
  }) => {
    const attr = (selector: string) => page.locator(selector).getAttribute('content');
    const image = await attr('meta[property="og:image"]');
    expect(image?.startsWith('https://')).toBe(true);
    expect(await attr('meta[property="og:image:secure_url"]')).toBe(image);
    expect(await attr('meta[property="og:image:type"]')).toBe('image/png');
    expect(await attr('meta[property="og:image:width"]')).toBe('1200');
    expect(await attr('meta[property="og:image:height"]')).toBe('630');
  });

  test('iconos PNG y manifest para apps y redes (el SVG no lo usan WhatsApp ni Facebook)', async ({
    page,
    request,
  }) => {
    const icons = [
      ['link[rel="icon"][sizes="32x32"]', 32],
      ['link[rel="apple-touch-icon"]', 180],
    ] as const;
    for (const [selector, size] of icons) {
      const href = await page.locator(selector).getAttribute('href');
      const response = await request.get(href ?? '');
      expect(response.status(), selector).toBe(200);
      expect(response.headers()['content-type']).toContain('image/png');
      expect(href).toContain(String(size));
    }

    const manifestHref = await page.locator('link[rel="manifest"]').getAttribute('href');
    const manifest = (await (await request.get(manifestHref ?? '')).json()) as {
      name: string;
      icons: { src: string; sizes: string }[];
    };
    expect(manifest.name).toBeTruthy();
    expect(manifest.icons.map((i) => i.sizes)).toEqual(
      expect.arrayContaining(['192x192', '512x512']),
    );
    for (const icon of manifest.icons) expect((await request.get(icon.src)).status()).toBe(200);
  });
});
