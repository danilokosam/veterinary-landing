/**
 * Auditoría Lighthouse real (móvil y escritorio) contra el build de producción.
 *
 *   npm run audit:lighthouse     (requiere `npm run build` previo)
 *
 * Levanta `astro preview` en un puerto propio, lanza el Chromium de Playwright, guarda los
 * informes HTML en `reports/` (ignorado por git) y FALLA si alguna categoría no llega al umbral.
 * No forma parte de `test:all` porque tarda ~1 min y depende de la máquina.
 */
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export const LIGHTHOUSE_THRESHOLDS = {
  performance: 95,
  accessibility: 100,
  'best-practices': 100,
  seo: 100,
} as const;

export type Category = keyof typeof LIGHTHOUSE_THRESHOLDS;

export interface ScoreRow {
  category: Category;
  score: number;
  min: number;
  ok: boolean;
}

/** Lighthouse puntúa de 0 a 1 (o null si no pudo medir): se normaliza a 0–100. */
export function evaluateScores(scores: Partial<Record<Category, number | null>>): {
  ok: boolean;
  rows: ScoreRow[];
} {
  const rows = (Object.keys(LIGHTHOUSE_THRESHOLDS) as Category[]).map((category) => {
    const score = Math.round((scores[category] ?? 0) * 100);
    const min = LIGHTHOUSE_THRESHOLDS[category];
    return { category, score, min, ok: score >= min };
  });
  return { ok: rows.every((row) => row.ok), rows };
}

const PORT = 4323;

async function waitForServer(url: string, timeoutMs = 30_000): Promise<void> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {
      // aún arrancando
    }
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
  throw new Error(`El servidor de preview no respondió en ${url}`);
}

async function main(): Promise<void> {
  const [{ default: lighthouse }, chromeLauncher, { chromium }] = await Promise.all([
    import('lighthouse'),
    import('chrome-launcher'),
    import('@playwright/test'),
  ]);

  const url = `http://localhost:${PORT}/`;
  // Node ejecuta Astro directamente (sin shell): kill() cierra el servidor también en Windows.
  const astroBin = join('node_modules', 'astro', 'bin', 'astro.mjs');
  const preview = spawn(process.execPath, [astroBin, 'preview', '--port', String(PORT)], {
    stdio: 'ignore',
  });
  const chrome = await chromeLauncher.launch({
    chromePath: chromium.executablePath(),
    chromeFlags: ['--headless=new', '--no-sandbox'],
  });

  let allOk = true;
  try {
    await waitForServer(url);
    mkdirSync('reports', { recursive: true });

    for (const formFactor of ['mobile', 'desktop'] as const) {
      const result = await lighthouse(
        url,
        { port: chrome.port, output: 'html', logLevel: 'error' },
        formFactor === 'desktop'
          ? (await import('lighthouse/core/config/desktop-config.js')).default
          : undefined,
      );
      if (!result) throw new Error('Lighthouse no devolvió resultados');

      const report = Array.isArray(result.report) ? result.report.join('') : result.report;
      writeFileSync(join('reports', `lighthouse-${formFactor}.html`), report);

      const scores = Object.fromEntries(
        Object.entries(result.lhr.categories).map(([id, cat]) => [id, cat.score]),
      );
      const { ok, rows } = evaluateScores(scores);
      allOk &&= ok;

      const audits = result.lhr.audits;
      console.log(`\nLighthouse ${formFactor}:`);
      for (const row of rows) {
        console.log(
          `  ${row.ok ? '✔' : '✘'} ${row.category.padEnd(15)} ${row.score} (mín. ${row.min})`,
        );
      }
      console.log(
        `  LCP ${audits['largest-contentful-paint']?.displayValue} · CLS ${audits['cumulative-layout-shift']?.displayValue} · TBT ${audits['total-blocking-time']?.displayValue}`,
      );
    }
  } finally {
    chrome.kill();
    preview.kill();
  }

  console.log('\nInformes: reports/lighthouse-mobile.html, reports/lighthouse-desktop.html');
  if (!allOk) {
    console.error('✘ Lighthouse por debajo de los umbrales.');
    process.exit(1);
  }
}

if (import.meta.main) {
  main().then(
    () => process.exit(0),
    (error: unknown) => {
      console.error(error);
      process.exit(1);
    },
  );
}
