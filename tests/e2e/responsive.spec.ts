import { expect, test } from '@playwright/test';

const WIDTHS = [320, 375, 414, 768, 1024, 1280, 1920];

// Barrido de anchos con un solo navegador (desktop) y viewport variable.
test.describe('responsive', () => {
  test.skip(({ isMobile }) => isMobile, 'una vez, en el proyecto desktop');

  for (const width of WIDTHS) {
    test(`${width}px: sin scroll horizontal, navegación adecuada y CTA visible`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/');

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);

      await expect(page.locator('#inicio h1')).toBeInViewport();
      await expect(page.getByRole('link', { name: 'Pedir cita por WhatsApp' })).toBeVisible();

      // Barra de la referencia: Menú siempre; Escríbenos (WhatsApp) desde 640 px; Pedir cita siempre.
      await expect(page.getByRole('button', { name: 'Abrir menú' })).toBeVisible();
      await expect(
        page.getByRole('banner').getByRole('link', { name: 'Pedir cita' }),
      ).toBeVisible();
      const chat = page.getByRole('banner').getByRole('link', { name: /Escríbenos/ });
      if (width >= 640) await expect(chat).toBeVisible();
      else await expect(chat).toBeHidden();
      // Los enlaces de sección viven en el menú desplegable.
      await expect(page.getByRole('navigation', { name: 'Principal' })).toBeHidden();
    });
  }
});
