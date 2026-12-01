import { expect, test } from '@playwright/test';

/**
 * Test de humo del Milestone 1: valida que el build de producción se sirve
 * correctamente y cumple las bases (idioma, SEO mínimo, sin errores de consola,
 * sin scroll horizontal en móvil). Se amplía en el Milestone 5.
 */
test.describe('home (smoke)', () => {
  test('responde 200 con HTML semántico y metadatos base', async ({ page }) => {
    const response = await page.goto('/');
    expect(response?.status()).toBe(200);

    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    await expect(page).toHaveTitle(/veterinari/i);
    await expect(page.locator('meta[name="viewport"]')).toHaveAttribute(
      'content',
      /width=device-width/,
    );
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{50,}/);
    await expect(page.locator('h1')).toHaveCount(1);
  });

  test('no emite errores de consola ni excepciones', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/');
    await page.waitForLoadState('networkidle');
    expect(errors).toEqual([]);
  });

  test('no provoca scroll horizontal', async ({ page }) => {
    await page.goto('/');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
