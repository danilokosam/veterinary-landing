import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

/** Escaneo axe de toda la página; devuelve un resumen legible si falla. */
async function scan(page: Page, include?: string) {
  const builder = new AxeBuilder({ page }).withTags(WCAG_TAGS);
  if (include) builder.include(include);
  const { violations } = await builder.analyze();
  return violations.map(
    (v) => `${v.impact} · ${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`,
  );
}

const isMobile = (name: string) => name.startsWith('mobile');

// DOM estable (sin animaciones a medias) para que axe mida contrastes reales.
test.use({ reducedMotion: 'reduce' });

test.describe('accesibilidad (axe-core, WCAG 2.2 AA)', () => {
  test('la página completa no tiene violaciones', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    expect(await scan(page)).toEqual([]);
  });

  test('el formulario en estado de error no tiene violaciones', async ({ page }) => {
    await page.goto('/#cita');
    await page.getByRole('button', { name: 'Enviar por WhatsApp' }).click();
    await expect(page.getByRole('status')).toContainText(/revisa/i);
    expect(await scan(page, '#cita')).toEqual([]);
  });

  test('móvil: el menú abierto no tiene violaciones', async ({ page }, testInfo) => {
    test.skip(!isMobile(testInfo.project.name), 'solo móvil');
    await page.goto('/');
    await page.getByRole('button', { name: 'Abrir menú' }).click();
    await expect(page.getByRole('navigation', { name: 'Menú móvil' })).toBeVisible();
    expect(await scan(page, '#menu-movil')).toEqual([]);
  });
});

test.describe('estructura semántica', () => {
  test('landmarks únicos y navegaciones con nombre', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('banner')).toHaveCount(1);
    await expect(page.getByRole('main')).toHaveCount(1);
    await expect(page.getByRole('contentinfo')).toHaveCount(1);
    const navNames = await page
      .getByRole('navigation')
      .evaluateAll((navs) => navs.map((n) => n.getAttribute('aria-label')));
    expect(navNames.every(Boolean)).toBe(true);
    expect(new Set(navNames).size).toBe(navNames.length);
  });

  test('la jerarquía de encabezados no se salta niveles', async ({ page }) => {
    await page.goto('/');
    const levels = await page
      .locator('main h1, main h2, main h3, main h4')
      .evaluateAll((hs) => hs.map((h) => Number(h.tagName[1])));
    expect(levels[0]).toBe(1);
    for (let i = 1; i < levels.length; i++) {
      expect((levels[i] ?? 0) - (levels[i - 1] ?? 0)).toBeLessThanOrEqual(1);
    }
  });

  test('los titulares divididos en palabras conservan su nombre accesible', async ({ page }) => {
    await page.goto('/');
    await expect(
      page.getByRole('heading', { level: 2, name: 'Manos expertas, trato de familia' }),
    ).toHaveCount(1);
  });
});

test.describe('teclado', () => {
  test('el primer Tab muestra el enlace "Saltar al contenido" y lleva al contenido', async ({
    page,
  }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Saltar al contenido' });
    await expect(skip).toBeFocused();
    await expect(skip).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#contenido$/);
  });

  test('el foco es visible en los controles', async ({ page }) => {
    await page.goto('/#cita');
    const name = page.getByLabel('Tu nombre');
    await name.focus();
    const ring = await name.evaluate((el) => getComputedStyle(el).boxShadow);
    expect(ring).not.toBe('none');
  });

  test('el formulario se completa y envía solo con teclado', async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { __opened: string[] };
      w.__opened = [];
      window.open = ((url: string) => {
        w.__opened.push(url);
        return { opener: window } as unknown as Window;
      }) as typeof window.open;
    });
    await page.goto('/#cita');
    await page.getByLabel('Tu nombre').focus();
    await page.keyboard.type('María López');
    await page.keyboard.press('Tab');
    await page.keyboard.type('Luna');
    await page.keyboard.press('Tab');
    await page.keyboard.press('ArrowDown'); // Tipo de mascota → primera opción
    await page.keyboard.press('Tab');
    await page.keyboard.press('ArrowDown'); // Horario preferido → primera opción
    await page.keyboard.press('Tab');
    await page.keyboard.type('Vacuna anual y revisión general');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Space'); // Urgencia → primera opción
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');

    await expect
      .poll(() =>
        page.evaluate(() => (window as unknown as { __opened: string[] }).__opened.length),
      )
      .toBe(1);
  });
});
