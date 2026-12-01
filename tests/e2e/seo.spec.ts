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
});
