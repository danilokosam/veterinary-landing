import { expect, test, type Page } from '@playwright/test';

/**
 * Presupuesto de rendimiento (CLAUDE.md §10) en móvil con red "Slow 4G" y CPU ×4 emulados,
 * los mismos supuestos que el modo móvil de Lighthouse. Solo en el proyecto móvil.
 */
// Proyecto `performance-mobile` (playwright.config.ts): móvil, tras el resto de suites y en serie.
test.describe.configure({ mode: 'serial' });

async function throttle(page: Page) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 150,
    downloadThroughput: (1.6 * 1024 * 1024) / 8,
    uploadThroughput: (750 * 1024) / 8,
    connectionType: 'cellular4g',
  });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as {
      __perf: { lcp: number; lcpElement: string; cls: number; longTasks: number[][] };
    };
    w.__perf = { lcp: 0, lcpElement: '', cls: 0, longTasks: [] };
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as (PerformanceEntry & { element?: Element })[]) {
        w.__perf.lcp = entry.startTime;
        const el = entry.element;
        w.__perf.lcpElement = el ? `${el.tagName}${el.closest('#inicio') ? '#inicio' : ''}` : '';
      }
    }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as (PerformanceEntry & {
        value: number;
        hadRecentInput: boolean;
      })[]) {
        if (!entry.hadRecentInput) w.__perf.cls += entry.value;
      }
    }).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        w.__perf.longTasks.push([entry.startTime, entry.duration]);
      }
    }).observe({ type: 'longtask', buffered: true });
  });
  await throttle(page);
});

type Perf = { lcp: number; lcpElement: string; cls: number; longTasks: number[][] };
const perf = (page: Page) => page.evaluate(() => (window as unknown as { __perf: Perf }).__perf);

/**
 * TBT con la definición de Lighthouse: tareas largas que empiezan DESPUÉS del First
 * Contentful Paint (el trabajo previo al FCP ya lo reflejan FCP/LCP). El bloqueo previo al
 * FCP se devuelve solo como dato informativo.
 */
async function totalBlockingTime(page: Page) {
  const fcp = await page.evaluate(
    () => performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0,
  );
  const { longTasks } = await perf(page);
  const blocking = (tasks: number[][]) =>
    tasks.reduce((sum, [, duration]) => sum + Math.max(0, (duration ?? 0) - 50), 0);
  return {
    fcp,
    tbt: blocking(longTasks.filter(([start]) => (start ?? 0) >= fcp)),
    beforeFcp: blocking(longTasks.filter(([start]) => (start ?? 0) < fcp)),
  };
}

test('LCP ≤ 2,0 s, y el elemento LCP está en el hero', async ({ page }) => {
  await page.goto('/', { waitUntil: 'load' });
  await page.waitForTimeout(1_000);
  const { lcp, lcpElement } = await perf(page);
  test
    .info()
    .annotations.push({ type: 'LCP', description: `${Math.round(lcp)} ms (${lcpElement})` });
  expect(lcp).toBeGreaterThan(0);
  expect(lcp).toBeLessThanOrEqual(2_000);
  expect(lcpElement).toContain('#inicio');
});

test('CLS de carga ≤ 0,02 y TBT ≤ 150 ms (incluido el arranque de GSAP)', async ({ page }) => {
  await page.goto('/', { waitUntil: 'load' });
  await expect(page.locator('html')).toHaveAttribute('data-animations', 'ready', {
    timeout: 15_000,
  });
  await page.waitForTimeout(500);
  const { cls } = await perf(page);
  const { fcp, tbt, beforeFcp } = await totalBlockingTime(page);
  test.info().annotations.push({
    type: 'CLS/TBT',
    description: `CLS ${cls.toFixed(4)} · TBT ${Math.round(tbt)} ms · FCP ${Math.round(fcp)} ms · bloqueo previo al FCP ${Math.round(beforeFcp)} ms`,
  });
  expect(cls).toBeLessThanOrEqual(0.02);
  expect(tbt).toBeLessThanOrEqual(150);

  // Validación del instrumento: una tarea larga conocida DEBE detectarse; si no, el TBT de
  // arriba no estaría midiendo nada y el test daría un falso verde.
  const before = (await perf(page)).longTasks.length;
  await page.addScriptTag({
    content:
      'setTimeout(() => { const end = performance.now() + 120; while (performance.now() < end) {} }, 0);',
  });
  await expect.poll(async () => (await perf(page)).longTasks.length).toBeGreaterThan(before);
});

test('hasta el evento load solo se descarga el JS crítico (GSAP y Zod llegan después)', async ({
  page,
}) => {
  const scripts: string[] = [];
  page.on('request', (r) => {
    if (r.resourceType() === 'script') scripts.push(new URL(r.url()).pathname);
  });
  await page.goto('/', { waitUntil: 'load' });
  const atLoad = [...scripts];
  expect(atLoad.some((s) => /boot|FormularioWhatsApp\.client/.test(s))).toBe(false);
});

test('la imagen del hero llega en AVIF y dentro del presupuesto (≤ 120 KB)', async ({ page }) => {
  const heroResponse = page.waitForResponse((r) => r.url().includes('hero-golden'));
  await page.goto('/');
  const response = await heroResponse;
  expect(response.headers()['content-type']).toBe('image/avif');
  expect((await response.body()).byteLength).toBeLessThanOrEqual(120 * 1024);
});

test('solo se descargan las 2 fuentes y la del titular está precargada', async ({ page }) => {
  const fonts: string[] = [];
  page.on('request', (r) => {
    if (r.resourceType() === 'font') fonts.push(new URL(r.url()).pathname);
  });
  await page.goto('/', { waitUntil: 'load' });
  await page.waitForTimeout(500);
  expect(new Set(fonts).size).toBeLessThanOrEqual(2);
  await expect(page.locator('link[rel="preload"][as="font"]')).toHaveAttribute('href', /fraunces/);
  expect(await page.evaluate(() => document.fonts.check('1em "Fraunces Variable"'))).toBe(true);
});
