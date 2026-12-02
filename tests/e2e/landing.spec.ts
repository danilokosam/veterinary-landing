import { expect, test, type Page } from '@playwright/test';

const SECTIONS = [
  'inicio',
  'servicios',
  'como-funciona',
  'equipo',
  'opiniones',
  'cita',
  'contacto',
];
const WA_PREFIX = 'https://wa.me/34600000000?text=';

const isMobile = (projectName: string) => projectName.startsWith('mobile');

test.describe('estructura de la landing', () => {
  test('renderiza todas las secciones en el orden de la referencia', async ({ page }) => {
    await page.goto('/');
    const ids = await page
      .locator(SECTIONS.map((id) => `#${id}`).join(', '))
      .evaluateAll((els) => els.map((el) => el.id));
    expect(ids).toEqual(SECTIONS);
    await expect(page.locator('h1')).toHaveCount(1);
    // Cada sección (salvo el hero, que tiene el h1, y el footer) tiene su h2.
    for (const id of ['servicios', 'como-funciona', 'equipo', 'opiniones', 'cita']) {
      await expect(page.locator(`#${id} h2`)).toHaveCount(1);
    }
  });

  test('pinta 4 destacados y 4 pasos numerados', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#servicios [data-highlight]')).toHaveCount(4);
    await expect(page.locator('#como-funciona [data-step]')).toHaveCount(4);
    await expect(page.locator('#como-funciona [data-step-number]')).toHaveText([
      '1',
      '2',
      '3',
      '4',
    ]);
  });

  test('el hero es visible sin JavaScript (protección del LCP)', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.locator('#inicio h1')).toBeVisible();
    await expect(page.locator('#inicio h1')).toHaveCSS('opacity', '1');
    await expect(page.locator('#inicio img[data-hero-image]')).toBeVisible();
    await context.close();
  });
});

test.describe('imágenes optimizadas', () => {
  test('la imagen del hero es prioritaria y el resto se carga en diferido', async ({ page }) => {
    await page.goto('/');
    const hero = page.locator('img[data-hero-image]');
    await expect(hero).toHaveAttribute('loading', 'eager');
    await expect(hero).toHaveAttribute('fetchpriority', 'high');

    const others = page.locator('img:not([data-hero-image])');
    expect(await others.count()).toBeGreaterThan(0);
    for (const img of await others.all()) {
      await expect(img).toHaveAttribute('loading', 'lazy');
      await expect(img).toHaveAttribute('decoding', 'async');
    }
  });

  test('todas las imágenes tienen alt, dimensiones y fuentes AVIF + WebP', async ({ page }) => {
    await page.goto('/');
    for (const img of await page.locator('img').all()) {
      expect(await img.getAttribute('alt')).not.toBeNull();
      expect(Number(await img.getAttribute('width'))).toBeGreaterThan(0);
      expect(Number(await img.getAttribute('height'))).toBeGreaterThan(0);
    }
    const pictures = page.locator('picture');
    expect(await pictures.count()).toBeGreaterThan(0);
    for (const picture of await pictures.all()) {
      await expect(picture.locator('source[type="image/avif"]')).toHaveCount(1);
      await expect(picture.locator('source[type="image/webp"]')).toHaveCount(1);
    }
  });

  test('no descarga imágenes lejanas hasta que el usuario se acerca a ellas', async ({ page }) => {
    // Chrome decide la distancia de precarga de `loading="lazy"` según la red: 1250 px en 4G,
    // ~3000 px si la conexión es desconocida (como en local). Emulamos 4G para que el test sea
    // determinista y represente al usuario móvil real.
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 40,
      downloadThroughput: (9 * 1024 * 1024) / 8,
      uploadThroughput: (1.5 * 1024 * 1024) / 8,
      connectionType: 'cellular4g',
    });

    const requested: string[] = [];
    page.on('request', (request) => {
      if (request.resourceType() === 'image') requested.push(request.url());
    });

    await page.goto('/');
    await page.waitForLoadState('networkidle');
    expect(requested.some((url) => url.includes('hero-golden'))).toBe(true);
    expect(requested.some((url) => url.includes('especialista-laura'))).toBe(false);
    expect(requested.some((url) => url.includes('cliente-ana'))).toBe(false);

    await page.locator('#opiniones').scrollIntoViewIfNeeded();
    await expect
      .poll(() => requested.some((url) => url.includes('cliente-ana')), { timeout: 5_000 })
      .toBe(true);
  });
});

test.describe('navegación', () => {
  // Regresión: con content-visibility, un enlace profundo podía aterrizar en otra sección.
  for (const id of ['equipo', 'opiniones', 'cita']) {
    test(`un enlace profundo a #${id} deja la sección a la vista`, async ({ page }) => {
      await page.goto(`/#${id}`);
      await expect(page.locator(`#${id} h2`)).toBeInViewport();
      await page.waitForTimeout(1_500); // tras el renderizado progresivo y GSAP, sigue ahí
      await expect(page.locator(`#${id} h2`)).toBeInViewport();
    });
  }

  test('el nav queda fijo y toma el tono de la sección que tiene debajo', async ({ page }) => {
    await page.goto('/');
    const header = page.getByRole('banner');
    await expect(header).toHaveAttribute('data-nav-theme', 'dark');

    const expected = {
      servicios: 'coral',
      'como-funciona': 'light',
      opiniones: 'dark',
      cita: 'light',
    } as const;
    for (const [id, theme] of Object.entries(expected)) {
      // El borde superior de la sección justo bajo la línea central del nav (40 px).
      await page.evaluate((sectionId) => {
        const section = document.getElementById(sectionId);
        if (!section) throw new Error(`falta #${sectionId}`);
        window.scrollTo({
          top: section.getBoundingClientRect().top + window.scrollY - 10,
          behavior: 'instant',
        });
      }, id);
      await expect(header).toHaveAttribute('data-nav-theme', theme);
      expect((await header.boundingBox())?.y).toBe(0);
    }

    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await expect(header).toHaveAttribute('data-nav-theme', 'dark');
  });

  test('el nav muestra la hora de la clínica en Madrid (HH:MM)', async ({ page }, testInfo) => {
    test.skip(isMobile(testInfo.project.name), 'la ubicación y la hora se ocultan en móvil');
    await page.goto('/');
    const clock = page.locator('[data-clinic-clock]');
    await expect(clock).toHaveText(/^([01]\d|2[0-3]):[0-5]\d$/);
    const expected = await page.evaluate(() =>
      new Intl.DateTimeFormat('es-ES', {
        timeZone: 'Europe/Madrid',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
      }).format(new Date()),
    );
    await expect(clock).toHaveText(expected);
  });

  test('escritorio: palabra gigante detrás del perro, que la tapa por el centro', async ({
    page,
  }, testInfo) => {
    test.skip(isMobile(testInfo.project.name), 'composición de escritorio');
    await page.goto('/');
    const word = await page.locator('[data-hero-word]').boundingBox();
    const dog = await page.locator('[data-hero-frame]').boundingBox();
    if (!word || !dog) throw new Error('falta la palabra o la foto');
    expect(dog.y).toBeLessThan(word.y + word.height);
    expect(Math.abs(dog.x + dog.width / 2 - (word.x + word.width / 2))).toBeLessThan(24);
    const zOf = (selector: string) =>
      page.locator(selector).evaluate((el) => Number(getComputedStyle(el).zIndex) || 0);
    expect(await zOf('[data-hero-visual]')).toBeGreaterThan(await zOf('[data-hero-word]'));
  });

  // Regresión: en 320–375 px la palabra gigante ensanchaba la columna y el hero se cortaba por la
  // derecha (el overflow-hidden del hero lo ocultaba al test de responsive), y el perro la tapaba.
  for (const width of [320, 360, 375, 390, 430]) {
    test(`móvil ${width}px: todo el hero cabe y "HUELLA" se lee por encima del perro`, async ({
      page,
    }, testInfo) => {
      test.skip(!isMobile(testInfo.project.name), 'composición móvil');
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/');
      // Se mide el texto pintado (Range), no las cajas: un texto puede salirse de su caja.
      const boxes = await page.evaluate(() =>
        [
          '[data-hero-text]',
          '[data-hero-labels]',
          '[data-hero-word]',
          '[data-hero-visual]',
          '#inicio .rounded-3xl',
        ].map((selector) => {
          const el = document.querySelector(selector) as HTMLElement;
          const range = document.createRange();
          range.selectNodeContents(el);
          const text = range.getBoundingClientRect();
          const box = el.getBoundingClientRect();
          return {
            selector,
            left: Math.min(text.left, box.left),
            right: Math.max(text.right, box.right),
          };
        }),
      );
      for (const box of boxes) {
        expect(box.left, box.selector).toBeGreaterThanOrEqual(0);
        expect(box.right, box.selector).toBeLessThanOrEqual(width);
      }
      // La palabra se ve casi entera: el perro solo tapa su parte baja.
      const word = await page.locator('[data-hero-word]').boundingBox();
      const dog = await page.locator('[data-hero-frame]').boundingBox();
      if (!word || !dog) throw new Error('falta la palabra o la foto');
      expect((dog.y - word.y) / word.height).toBeGreaterThan(0.6);
      expect(dog.y).toBeLessThan(word.y + word.height); // pero sí la toca, como en la referencia
      // Las etiquetas van encima de la palabra, sin pisarla.
      const labels = await page.locator('[data-hero-labels]').boundingBox();
      expect((labels?.y ?? 0) + (labels?.height ?? 0)).toBeLessThanOrEqual(word.y + 4);
    });
  }

  test('tras saltar a #servicios, el nav es coral y no tapa el titular', async ({ page }) => {
    await page.goto('/#servicios');
    await expect(page.getByRole('banner')).toHaveAttribute('data-nav-theme', 'coral');
    const nav = await page.getByRole('banner').boundingBox();
    const heading = await page.locator('#servicios h2').boundingBox();
    expect(heading?.y ?? 0).toBeGreaterThanOrEqual(nav?.height ?? 80);
  });

  test('el menú (todas las pantallas) se abre, navega y se cierra', async ({ page }) => {
    await page.goto('/');
    const toggle = page.getByRole('button', { name: 'Abrir menú' });
    const menu = page.getByRole('navigation', { name: 'Principal' });

    await expect(menu).toBeHidden();
    await toggle.click();
    await expect(menu).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');

    await menu.getByRole('link', { name: 'Opiniones' }).click();
    await expect(menu).toBeHidden();
    await expect(page.locator('#opiniones h2')).toBeInViewport();

    await toggle.click();
    await expect(menu).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
  });
});

/* ───────────── Formulario → WhatsApp ───────────── */

const stubWindowOpen = (page: Page, mode: 'allow' | 'block') =>
  page.addInitScript((m) => {
    const calls: { url: string; target?: string | undefined }[] = [];
    (window as unknown as { __waCalls: typeof calls }).__waCalls = calls;
    window.open = ((url: string, target?: string) => {
      calls.push({ url, target });
      return m === 'allow' ? ({ opener: window } as unknown as Window) : null;
    }) as typeof window.open;
  }, mode);

const fillValidForm = async (page: Page) => {
  const form = page.getByRole('form', { name: /pide tu cita/i });
  await form.getByLabel('Tu nombre').fill('María López');
  await form.getByLabel('Nombre de tu mascota').fill('Luna');
  await form.getByLabel('Tipo de mascota').selectOption('gato');
  await form.getByLabel('Motivo de la consulta').fill('No quiere comer desde ayer y está decaída');
  await form.getByLabel('Urgente (hoy mismo)').check();
  await form.getByLabel('Horario preferido').selectOption('tarde');
  return form;
};

test.describe('formulario de cita por WhatsApp', () => {
  test('muestra errores accesibles y enfoca el primer campo inválido', async ({ page }) => {
    await page.goto('/#cita');
    const form = page.getByRole('form', { name: /pide tu cita/i });
    await form.getByRole('button', { name: 'Enviar por WhatsApp' }).click();

    const name = form.getByLabel('Tu nombre');
    await expect(name).toBeFocused();
    await expect(name).toHaveAttribute('aria-invalid', 'true');
    await expect(name).toHaveAccessibleDescription(/escribe tu nombre/i);
    await expect(form.locator('[data-field-error]:not(:empty)')).toHaveCount(6);
    await expect(page.getByRole('status')).toContainText(/revisa/i);
  });

  test('el error de un campo desaparece al corregirlo', async ({ page }) => {
    await page.goto('/#cita');
    const form = page.getByRole('form', { name: /pide tu cita/i });
    await form.getByRole('button', { name: 'Enviar por WhatsApp' }).click();
    const name = form.getByLabel('Tu nombre');
    await name.fill('María');
    await expect(name).toHaveAttribute('aria-invalid', 'false');
  });

  test('con datos válidos abre WhatsApp con el mensaje estructurado', async ({ page }) => {
    await stubWindowOpen(page, 'allow');
    await page.goto('/#cita');
    const form = await fillValidForm(page);
    await form.getByRole('button', { name: 'Enviar por WhatsApp' }).click();

    const calls = await page.evaluate(
      () =>
        (window as unknown as { __waCalls: { url: string; target?: string | undefined }[] })
          .__waCalls,
    );
    expect(calls).toHaveLength(1);
    expect(calls[0]?.target).toBe('_blank');
    expect(calls[0]?.url.startsWith(WA_PREFIX)).toBe(true);

    const text = new URL(calls[0]?.url ?? '').searchParams.get('text') ?? '';
    expect(text).toContain('*Dueño/a:* María López');
    expect(text).toContain('*Mascota:* Luna (Gato)');
    expect(text).toContain('*Urgencia:* Urgente (hoy mismo)');

    await expect(page.getByRole('status')).toContainText(/hemos abierto whatsapp/i);
    await expect(page.getByRole('link', { name: 'Abrir WhatsApp' })).toHaveAttribute(
      'href',
      calls[0]?.url ?? '',
    );
  });

  test('si el navegador bloquea la pestaña nueva, navega a WhatsApp en la misma', async ({
    page,
  }) => {
    await page.route('https://wa.me/**', (route) =>
      route.fulfill({ status: 200, contentType: 'text/html', body: '<p>WhatsApp</p>' }),
    );
    await stubWindowOpen(page, 'block');
    await page.goto('/#cita');
    const form = await fillValidForm(page);
    await form.getByRole('button', { name: 'Enviar por WhatsApp' }).click();
    await expect(page).toHaveURL(/^https:\/\/wa\.me\/34600000000\?text=/);
  });
});

test.describe('botón volver arriba', () => {
  test('aparece sobre el de WhatsApp al dejar atrás el hero y lleva al inicio', async ({
    page,
  }) => {
    await page.goto('/');
    const toTop = page.getByRole('link', { name: 'Volver arriba', includeHidden: true });
    await expect(toTop).toHaveCount(1); // ya no está duplicado en el footer
    await expect(toTop).toBeHidden();

    await page.locator('#como-funciona').scrollIntoViewIfNeeded();
    await expect(toTop).toBeVisible();

    // Encima del botón de WhatsApp y alineado con él.
    const top = await toTop.boundingBox();
    const wa = await page.getByRole('link', { name: 'Escríbenos por WhatsApp' }).boundingBox();
    expect(top && wa && top.y + top.height <= wa.y).toBe(true);
    expect(top && wa && Math.abs(top.x + top.width / 2 - (wa.x + wa.width / 2))).toBeLessThan(2);

    await toTop.click();
    await expect(page.locator('#inicio h1')).toBeInViewport();
    await expect(toTop).toBeHidden();
  });

  test('el footer ya no tiene el enlace "Volver arriba"', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#contacto').getByText('Volver arriba')).toHaveCount(0);
  });
});

test.describe('testimonios', () => {
  test('los indicadores permiten cambiar de opinión', async ({ page }) => {
    await page.goto('/#opiniones');
    const dots = page.locator('#opiniones').getByRole('button', { name: /ver opinión/i });
    await expect(dots).toHaveCount(3);
    await expect(dots.first()).toHaveAttribute('aria-current', 'true');
    await dots.nth(1).click();
    await expect(dots.nth(1)).toHaveAttribute('aria-current', 'true');
    await expect(dots.first()).not.toHaveAttribute('aria-current', 'true');
  });
});
