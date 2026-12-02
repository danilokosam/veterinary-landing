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
      '[data-word]',
      '[data-marquee-track]',
      '[data-manifesto-line]',
      '[data-team-item]',
      '[data-team-photo-frame]',
      '[data-star]',
      '[data-benefit]',
      '[data-footer-col]',
    ]) {
      for (const el of await page.locator(selector).all()) {
        await expect(el).toHaveCSS('opacity', '1');
        expect((await el.getAttribute('style')) ?? '').not.toMatch(/transform|translate/);
      }
    }
    // La banda (bucle CSS infinito) también queda quieta.
    await expect(page.locator('[data-marquee-track]')).toHaveCSS('transform', 'none');
  });
});

test.describe('con animaciones', () => {
  test.beforeEach(async ({ page }) => {
    // Registra cualquier cambio de estilo en el hero desde el primer byte.
    await page.addInitScript(() => {
      const w = window as unknown as {
        __heroMutations: string[];
        __cls: number;
        __clsSources: string[];
      };
      w.__heroMutations = [];
      w.__cls = 0;
      w.__clsSources = [];
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as (PerformanceEntry & {
          value: number;
          hadRecentInput: boolean;
          sources?: {
            node?: Node | null;
            previousRect: DOMRectReadOnly;
            currentRect: DOMRectReadOnly;
          }[];
        })[]) {
          if (entry.hadRecentInput) continue;
          w.__cls += entry.value;
          // Diagnóstico: qué se movió, para que un fallo diga la causa y no solo la cifra.
          for (const source of entry.sources ?? []) {
            const el = source.node instanceof Element ? source.node : null;
            const name = el ? el.id || `${el.tagName}.${String(el.className).slice(0, 40)}` : '?';
            w.__clsSources.push(
              `${entry.value.toFixed(3)} @${Math.round(scrollY)} ${name} y ${Math.round(source.previousRect.y)}→${Math.round(source.currentRect.y)} h ${Math.round(source.previousRect.height)}→${Math.round(source.currentRect.height)}`,
            );
          }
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

    for (const selector of [
      '[data-highlight]',
      '[data-step] h3',
      '[data-reveal]',
      '[data-word]',
      '[data-team-item]',
      '[data-star]',
      '[data-benefit]',
      '[data-footer-col]',
    ]) {
      for (const el of await page.locator(selector).all()) {
        await expect(el).toHaveCSS('opacity', '1', { timeout: 5_000 });
        await expect(el).toHaveCSS('transform', 'none', { timeout: 5_000 });
      }
    }
  });

  test('parallax: la decoración del equipo se mueve con el scroll', async ({ page }) => {
    await page.goto('/');
    await waitForAnimations(page);

    const decor = page.locator('#equipo [data-decor]').first();
    const transformOf = () => decor.evaluate((el) => getComputedStyle(el).transform);

    await page.locator('#equipo').scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    const before = await transformOf();
    await page.mouse.wheel(0, 350);
    await expect.poll(transformOf, { timeout: 3_000 }).not.toBe(before);
  });

  /* ───── Efectos del vídeo de referencia (Servicios, Equipo, Opiniones) ───── */

  const scrollSectionTo = (page: Page, id: string, viewportFraction: number) =>
    page.evaluate(
      ([sectionId, fraction]) => {
        const section = document.getElementById(sectionId as string) as HTMLElement;
        const top = section.getBoundingClientRect().top + scrollY;
        window.scrollTo({ top: top - innerHeight * (fraction as number), behavior: 'instant' });
      },
      [id, viewportFraction] as const,
    );
  const opacityOf = (page: Page, selector: string, index = 0) =>
    page
      .locator(selector)
      .nth(index)
      .evaluate((el) => Number(getComputedStyle(el).opacity));

  test('servicios: cada tarjeta tiene una foto fija que se desplaza con el scroll', async ({
    page,
  }) => {
    await page.goto('/');
    await waitForAnimations(page);
    const card = page.locator('[data-highlight]').first();
    await expect(card.locator('img')).toHaveCount(1);
    const src = await card.locator('img').getAttribute('src');
    const layer = card.locator('[data-service-parallax]');
    const yOf = () => layer.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).f);

    await scrollSectionTo(page, 'servicios', 0.7);
    await page.waitForTimeout(700);
    const before = await yOf();
    await scrollSectionTo(page, 'servicios', -0.2);
    await expect.poll(yOf, { timeout: 3_000 }).toBeGreaterThan(before + 5);
    expect(await card.locator('img').getAttribute('src')).toBe(src); // la imagen no cambia
  });

  test('equipo: las letras del nombre se juntan y la foto se destapa con el scroll', async ({
    page,
  }) => {
    await page.goto('/');
    await waitForAnimations(page);
    const letter = page.locator('[data-scatter] [data-letter]').first();
    const frame = page.locator('[data-team-photo-frame]');
    const scaleOf = (locator: typeof frame) =>
      locator.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).a);
    // Antes de entrar: letras desordenadas e invisibles, marco reducido.
    expect(await letter.evaluate((el) => getComputedStyle(el).transform)).not.toBe('none');
    expect(await opacityOf(page, '[data-scatter] [data-letter]')).toBe(0);
    expect(await scaleOf(frame)).toBeLessThan(0.9);
    // Ya dentro: cada letra en su sitio y la foto a tamaño completo.
    await scrollSectionTo(page, 'equipo', 0.05);
    await expect
      .poll(() => opacityOf(page, '[data-scatter] [data-letter]'), { timeout: 3_000 })
      .toBe(1);
    await expect
      .poll(() => letter.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).e))
      .toBe(0);
    // La foto (en móvil, debajo del texto) termina de destaparse con su centro al 60 %.
    await frame.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const top = scrollY + r.top + r.height / 2 - innerHeight * 0.4;
      window.scrollTo({ top, behavior: 'instant' });
    });
    await expect.poll(() => scaleOf(frame), { timeout: 3_000 }).toBeCloseTo(1, 2);
    // El nombre accesible sigue completo.
    await expect(page.getByRole('heading', { level: 3, name: 'Dra. Laura Martín' })).toHaveCount(1);
  });

  test('opiniones: al bajar se van activando los nombres y su opinión', async ({ page }) => {
    await page.goto('/');
    await waitForAnimations(page);
    const names = page.locator('#opiniones').getByRole('button', { name: /ver opinión/i });
    await scrollSectionTo(page, 'opiniones', 0.3);
    await expect(names.first()).toHaveAttribute('aria-current', 'true');
    await scrollSectionTo(page, 'opiniones', -0.6);
    await expect(names.last()).toHaveAttribute('aria-current', 'true', { timeout: 3_000 });
    await expect(page.locator('#opiniones [data-slide]').last()).toBeInViewport();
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

  // Regresión: si la página se pinta antes de que llegue Nunito, el respaldo métrico (Arial,
  // Arial Bold o Arial Black según el peso) debe ocupar lo mismo; si no, el hero salta al cambiar.
  test('el cambio de la fuente de respaldo a Nunito no mueve el contenido (fuente lenta)', async ({
    page,
  }) => {
    await page.route(/\.woff2$/, async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 1_500));
      await route.continue();
    });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
    const { cls, sources } = await page.evaluate(() => {
      const w = window as unknown as { __cls: number; __clsSources: string[] };
      return { cls: w.__cls, sources: w.__clsSources };
    });
    expect(await page.evaluate(() => document.fonts.check('900 1em "Nunito Variable"'))).toBe(true);
    expect(cls, ['desplazamientos:', ...sources].join(' | ')).toBeLessThan(0.02);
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

    const { cls, sources } = await page.evaluate(() => {
      const w = window as unknown as { __cls: number; __clsSources: string[] };
      return { cls: w.__cls, sources: w.__clsSources };
    });
    expect(cls, ['desplazamientos:', ...sources].join(' | ')).toBeLessThan(0.02);
    expect(errors).toEqual([]);
  });
});

test.describe('efectos de scroll de gran marca', () => {
  const matrixOf = (page: Page, selector: string) =>
    page
      .locator(selector)
      .first()
      .evaluate((el) => getComputedStyle(el).transform);
  const scaleXOf = async (page: Page, selector: string) => {
    const m = await matrixOf(page, selector);
    return m === 'none' ? 1 : Number(m.slice('matrix('.length).split(',')[0]);
  };

  test('la barra de progreso avanza con el scroll', async ({ page }) => {
    await page.goto('/');
    await waitForAnimations(page);
    expect(await scaleXOf(page, '[data-scroll-progress]')).toBeLessThan(0.05);
    await page.locator('#equipo').scrollIntoViewIfNeeded();
    await expect
      .poll(() => scaleXOf(page, '[data-scroll-progress]'), { timeout: 3_000 })
      .toBeGreaterThan(0.25);
  });

  // Misma transición en escritorio y en móvil: el hero se fija por abajo y la patita lleva a Servicios.
  test('el perro se acerca un poco y una patita coral lleva a Servicios', async ({ page }) => {
    await page.goto('/');
    await waitForAnimations(page);
    const hero = page.locator('[data-hero-sticky]');
    const frame = page.locator('[data-hero-frame]');
    const paw = page.locator('[data-hero-paw]');
    const cover = page.locator('[data-hero-cover]');
    const header = page.getByRole('banner');
    const opacityOf = (locator: typeof paw) =>
      locator.evaluate((el) => Number(getComputedStyle(el).opacity));
    const before = (await frame.boundingBox())?.width ?? 0;
    await expect(paw).toHaveCSS('opacity', '0');

    // Posición de scroll a una fracción del recorrido (mientras se cruza el separador).
    const scrollToProgress = (progress: number) =>
      page.evaluate((p) => {
        const spacer = document.querySelector('[data-hero-spacer]') as HTMLElement;
        const top = spacer.getBoundingClientRect().top + scrollY - innerHeight;
        window.scrollTo({ top: top + spacer.offsetHeight * p, behavior: 'instant' });
      }, progress);

    // A mitad: el hero sigue fijo con su final a la vista, la patita asoma y el perro apenas crece.
    await scrollToProgress(0.45);
    await expect.poll(() => opacityOf(paw), { timeout: 3_000 }).toBeGreaterThan(0.3);
    const fixedAt = (await hero.boundingBox())?.y;
    await scrollToProgress(0.55);
    await expect.poll(async () => (await hero.boundingBox())?.y).toBe(fixedAt);
    const viewport = page.viewportSize() ?? { width: 1280, height: 720 };
    const heroBox = await hero.boundingBox();
    expect(Math.round((heroBox?.y ?? 0) + (heroBox?.height ?? 0))).toBeGreaterThanOrEqual(
      viewport.height - 1,
    );
    expect((await frame.boundingBox())?.width ?? 0).toBeLessThanOrEqual(before * 1.15 + 1);

    // Al final: pantalla coral (el fondo de Servicios) y nav en coral.
    await scrollToProgress(1);
    await expect.poll(() => opacityOf(cover), { timeout: 4_000 }).toBeGreaterThan(0.95);
    await expect(header).toHaveAttribute('data-nav-theme', 'coral');

    // Al volver arriba, todo como en el HTML estático.
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await expect(page.locator('#inicio h1')).toHaveCSS('opacity', '1', { timeout: 4_000 });
    await expect.poll(() => opacityOf(paw), { timeout: 4_000 }).toBe(0);
    await expect(header).toHaveAttribute('data-nav-theme', 'dark');
  });

  test('los titulares se revelan palabra a palabra', async ({ page }) => {
    await page.goto('/');
    await waitForAnimations(page);
    const words = page.locator('#equipo [data-word]');
    expect(await words.count()).toBeGreaterThan(1);
    // Mientras el titular está fuera de pantalla, las palabras esperan bajo la máscara.
    expect(await matrixOf(page, '#equipo [data-word]')).not.toBe('none');

    await page.locator('#equipo h2').scrollIntoViewIfNeeded();
    for (const word of await words.all()) {
      await expect(word).toHaveCSS('transform', 'none', { timeout: 4_000 });
    }
  });

  test('marquee: avanza sola en bucle, sin depender del scroll', async ({ page }) => {
    await page.goto('/');
    await page.locator('[data-marquee]').scrollIntoViewIfNeeded();
    const xOf = () =>
      page
        .locator('[data-marquee-track]')
        .evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).e);
    const first = await xOf();
    await page.waitForTimeout(800); // sin tocar el scroll
    const second = await xOf();
    expect(second).toBeLessThan(first); // se ha movido hacia la izquierda ella sola
    const timing = await page
      .locator('[data-marquee-track]')
      .evaluate((el) => el.getAnimations()[0]?.effect?.getTiming());
    expect(timing?.iterations).toBe(Number.POSITIVE_INFINITY);
  });

  test('manifiesto: las palabras se cruzan en sentidos opuestos al hacer scroll', async ({
    page,
  }) => {
    await page.goto('/');
    await waitForAnimations(page);
    await page.locator('[data-manifesto]').scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    const lines = page.locator('[data-manifesto-line]');
    const xOf = (i: number) =>
      lines.nth(i).evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41);
    const before = [await xOf(0), await xOf(1)];

    await page.mouse.wheel(0, 300);
    await expect.poll(() => xOf(0), { timeout: 3_000 }).toBeLessThan(before[0] ?? 0);
    // La segunda palabra va en sentido contrario.
    expect(await xOf(1)).toBeGreaterThan(before[1] ?? 0);
  });

  test('la banda de mascotas es la única animación infinita de la página', async ({ page }) => {
    await page.goto('/');
    await waitForAnimations(page);
    await scrollThrough(page);
    const infinite = await page.evaluate(() =>
      document
        .getAnimations()
        .filter((a) => a.effect?.getTiming().iterations === Number.POSITIVE_INFINITY)
        .map((a) => (a.effect as KeyframeEffect | null)?.target as Element | null)
        .filter((el) => !el?.matches('[data-marquee-track]'))
        .map((el) => el?.outerHTML.slice(0, 80)),
    );
    expect(infinite).toEqual([]);
  });

  test('desktop: la decoración del hero sigue al cursor', async ({ page, isMobile }) => {
    test.skip(isMobile, 'solo con puntero fino');
    await page.goto('/');
    await waitForAnimations(page);
    const box = await page.locator('#inicio').boundingBox();
    if (!box) throw new Error('hero sin caja');
    await page.mouse.move(box.x + box.width * 0.95, box.y + box.height * 0.9, { steps: 5 });
    await expect
      .poll(() => matrixOf(page, '#inicio [data-decor-layer]'), { timeout: 3_000 })
      .not.toBe('none');
  });

  test('desktop: la línea de progreso recorre los pasos con el scroll', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name.startsWith('mobile'), 'solo desktop');
    await page.goto('/');
    await waitForAnimations(page);
    await page.locator('#como-funciona [data-steps]').scrollIntoViewIfNeeded();
    await page.mouse.wheel(0, 250);
    await expect
      .poll(() => scaleXOf(page, '[data-steps-progress]'), { timeout: 3_000 })
      .toBeGreaterThan(0.1);
  });
});
