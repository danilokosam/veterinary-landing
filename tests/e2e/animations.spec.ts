import { expect, test, type Page } from '@playwright/test';

const ANIMATION_CHUNK = /boot|gsap|scrolltrigger/i;

/** Desplaza la página poco a poco, como un usuario, para disparar los ScrollTrigger. */
async function scrollThrough(page: Page, step = 400) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += step) {
    await page.mouse.wheel(0, step);
    await page.waitForTimeout(60);
  }
}

const waitForAnimations = (page: Page) =>
  expect(page.locator('html')).toHaveAttribute('data-animations', 'ready', { timeout: 8_000 });

test.describe('prefers-reduced-motion: reduce', () => {
  test.use({ reducedMotion: 'reduce' });

  test('no descarga GSAP y todo el contenido queda visible y estático', async ({ page }) => {
    const scripts: string[] = [];
    page.on('request', (r) => {
      if (r.resourceType() === 'script') scripts.push(r.url());
    });

    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await scrollThrough(page);
    await page.waitForTimeout(500);

    expect(scripts.filter((url) => ANIMATION_CHUNK.test(url))).toEqual([]);
    await expect(page.locator('html')).not.toHaveAttribute('data-animations', /.*/);

    for (const selector of [
      '[data-highlight]',
      '[data-step-number]',
      '[data-reveal]',
      '[data-decor]',
    ]) {
      for (const el of await page.locator(selector).all()) {
        await expect(el).toHaveCSS('opacity', '1');
        expect((await el.getAttribute('style')) ?? '').not.toMatch(/transform|translate/);
      }
    }
  });
});

test.describe('con animaciones', () => {
  test.beforeEach(async ({ page }) => {
    // Registra cualquier cambio de estilo en el hero desde el primer byte.
    await page.addInitScript(() => {
      const w = window as unknown as { __heroMutations: string[]; __cls: number };
      w.__heroMutations = [];
      w.__cls = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as (PerformanceEntry & {
          value: number;
          hadRecentInput: boolean;
        })[]) {
          if (!entry.hadRecentInput) w.__cls += entry.value;
        }
      }).observe({ type: 'layout-shift', buffered: true });
      document.addEventListener('DOMContentLoaded', () => {
        const hero = document.getElementById('inicio');
        if (!hero) return;
        new MutationObserver((records) => {
          for (const r of records) {
            const el = r.target as Element;
            if (el.matches('h1, h1 *, [data-hero-image], p, a')) w.__heroMutations.push(el.tagName);
          }
        }).observe(hero, { attributes: true, attributeFilter: ['style', 'class'], subtree: true });
      });
    });
  });

  test('GSAP se carga en diferido y nunca toca el titular ni la imagen del hero', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.locator('#inicio h1')).toHaveCSS('opacity', '1');
    await expect(page.locator('img[data-hero-image]')).toHaveCSS('opacity', '1');
    await waitForAnimations(page);

    const mutations = await page.evaluate(
      () => (window as unknown as { __heroMutations: string[] }).__heroMutations,
    );
    expect(mutations).toEqual([]);
    await expect(page.locator('#inicio h1')).toHaveCSS('opacity', '1');
    await expect(page.locator('#inicio h1')).toHaveCSS('transform', 'none');
  });

  test('los pasos esperan ocultos fuera de pantalla y aparecen al hacer scroll', async ({
    page,
  }) => {
    await page.goto('/');
    await waitForAnimations(page);

    const firstNumber = page.locator('[data-step-number]').first();
    expect(Number(await firstNumber.evaluate((el) => getComputedStyle(el).opacity))).toBeLessThan(
      1,
    );

    await page.locator('#como-funciona').scrollIntoViewIfNeeded();
    for (const el of await page.locator('[data-step-number], [data-step-icon]').all()) {
      await expect(el).toHaveCSS('opacity', '1', { timeout: 5_000 });
    }
  });

  test('al terminar, todo el contenido animado queda visible y sin estilos residuales', async ({
    page,
  }) => {
    await page.goto('/');
    await waitForAnimations(page);
    await scrollThrough(page);

    for (const selector of ['[data-highlight]', '[data-step] h3', '[data-reveal]']) {
      for (const el of await page.locator(selector).all()) {
        await expect(el).toHaveCSS('opacity', '1', { timeout: 5_000 });
        await expect(el).toHaveCSS('transform', 'none', { timeout: 5_000 });
      }
    }
  });

  test('parallax: la decoración del equipo se mueve con el scroll y la foto no', async ({
    page,
  }) => {
    await page.goto('/');
    await waitForAnimations(page);

    const decor = page.locator('#equipo [data-decor]').first();
    const photo = page.locator('#equipo img');
    const transformOf = () => decor.evaluate((el) => getComputedStyle(el).transform);

    await page.locator('#equipo').scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    const before = await transformOf();
    await page.mouse.wheel(0, 350);
    await expect.poll(transformOf, { timeout: 3_000 }).not.toBe(before);
    await expect(photo).toHaveCSS('transform', 'none');
  });

  test('el formulario se puede usar mientras entra en pantalla', async ({ page }) => {
    await page.goto('/');
    await waitForAnimations(page);
    await page.locator('#cita').scrollIntoViewIfNeeded();

    const name = page.getByLabel('Tu nombre');
    await expect(name).not.toHaveCSS('pointer-events', 'none');
    await name.fill('María');
    await expect(name).toHaveValue('María');
  });

  test('las animaciones no provocan layout shift (CLS < 0.02) ni errores', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });

    await page.goto('/');
    await waitForAnimations(page);
    await scrollThrough(page);
    await page.waitForTimeout(800);

    const cls = await page.evaluate(() => (window as unknown as { __cls: number }).__cls);
    expect(cls).toBeLessThan(0.02);
    expect(errors).toEqual([]);
  });
});
