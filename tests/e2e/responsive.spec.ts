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

      const desktopNav = page.getByRole('navigation', { name: 'Principal' });
      const menuButton = page.getByRole('button', { name: 'Abrir menú' });
      if (width >= 1024) {
        await expect(desktopNav).toBeVisible();
        await expect(menuButton).toBeHidden();
      } else {
        await expect(desktopNav).toBeHidden();
        await expect(menuButton).toBeVisible();
      }
    });
  }
});
