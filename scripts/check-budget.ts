/**
 * Presupuesto de rendimiento estático sobre el build (CLAUDE.md §10).
 * Se ejecuta al final de `npm run build`: si algo se pasa del presupuesto, el build FALLA.
 *
 *   node scripts/check-budget.ts
 *
 * - JS inicial: scripts módulo del HTML (inline + externos) y todo lo que importan de forma
 *   ESTÁTICA (los `import()` dinámicos, como GSAP o Zod, no cuentan como iniciales).
 * - JS total: todos los .js de dist/_astro.
 * - CSS: todos los .css de dist/_astro.
 * - Imagen del hero: la variante AVIF/WebP más pesada.
 * Todos los tamaños en bytes gzip (nivel 9), salvo las imágenes, que ya van comprimidas.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, posix } from 'node:path';
import { gzipSync } from 'node:zlib';

export const BUDGET = {
  initialJs: 15 * 1024,
  totalJs: 60 * 1024,
  css: 20 * 1024,
  heroImage: 120 * 1024,
} as const;

export type Metric = keyof typeof BUDGET;
export type Measurements = Record<Metric, number>;

export interface BudgetRow {
  metric: Metric;
  actual: number;
  limit: number;
  ok: boolean;
}

export function extractModuleScripts(html: string): { external: string[]; inline: string[] } {
  const external = [...html.matchAll(/<script\b[^>]*type="module"[^>]*\bsrc="([^"]+)"[^>]*>/g)].map(
    (m) => m[1] ?? '',
  );
  const inline = [
    ...html.matchAll(/<script\b(?![^>]*\bsrc=)[^>]*type="module"[^>]*>([\s\S]*?)<\/script>/g),
  ].map((m) => m[1] ?? '');
  return { external, inline };
}

/** Imports estáticos (`import x from "…"` / `import "…"`), nunca `import("…")`. */
export function staticImportsOf(js: string): string[] {
  return [...js.matchAll(/\bimport\s*(?:[\w$*{}\s,]+?\s*from\s*)?["']([^"']+)["']/g)].map(
    (m) => m[1] ?? '',
  );
}

/** Recorre el grafo de imports estáticos desde `entries` (rutas relativas a dist/_astro). */
export function collectStaticGraph(entries: string[], read: (file: string) => string): Set<string> {
  const seen = new Set<string>();
  const pending = [...entries];
  while (pending.length) {
    const file = pending.pop();
    if (!file || seen.has(file)) continue;
    seen.add(file);
    for (const spec of staticImportsOf(read(file))) {
      pending.push(posix.normalize(posix.join(posix.dirname(file), spec)));
    }
  }
  return seen;
}

export function evaluateBudget(
  actual: Measurements,
  budget: Record<Metric, number> = BUDGET,
): { ok: boolean; rows: BudgetRow[] } {
  const rows = (Object.keys(budget) as Metric[]).map((metric) => ({
    metric,
    actual: actual[metric],
    limit: budget[metric],
    ok: actual[metric] <= budget[metric],
  }));
  return { ok: rows.every((row) => row.ok), rows };
}

const gzip = (content: string | Buffer) => gzipSync(content, { level: 9 }).length;

export function measureDist(dist: string): Measurements {
  const assets = join(dist, '_astro');
  const files = readdirSync(assets);
  const read = (file: string) => readFileSync(join(assets, file), 'utf8');

  const html = readFileSync(join(dist, 'index.html'), 'utf8');
  const { external, inline } = extractModuleScripts(html);
  const entries = external.map((src) => src.replace(/^\/_astro\//, ''));
  const initialFiles = collectStaticGraph(entries, (f) =>
    existsSync(join(assets, f)) ? read(f) : '',
  );

  const sum = (names: Iterable<string>) => [...names].reduce((acc, f) => acc + gzip(read(f)), 0);
  const heroVariants = files.filter((f) => /^hero-.*\.(avif|webp)$/.test(f));

  return {
    initialJs: sum(initialFiles) + inline.reduce((acc, code) => acc + gzip(code), 0),
    totalJs:
      sum(files.filter((f) => f.endsWith('.js'))) + inline.reduce((acc, c) => acc + gzip(c), 0),
    css: sum(files.filter((f) => f.endsWith('.css'))),
    heroImage: Math.max(0, ...heroVariants.map((f) => statSync(join(assets, f)).size)),
  };
}

const kb = (bytes: number) => `${(bytes / 1024).toFixed(1)} KB`;

function main(): void {
  const dist = join(process.cwd(), 'dist');
  const { ok, rows } = evaluateBudget(measureDist(dist));
  console.log('\nPresupuesto de rendimiento (gzip):');
  for (const row of rows) {
    const pct = Math.round((row.actual / row.limit) * 100);
    console.log(
      `  ${row.ok ? '✔' : '✘'} ${row.metric.padEnd(10)} ${kb(row.actual).padStart(9)} / ${kb(row.limit).padEnd(9)} (${pct} %)`,
    );
  }
  if (!ok) {
    console.error('\n✘ Presupuesto superado: revisa CLAUDE.md §10 antes de continuar.\n');
    process.exit(1);
  }
  console.log('✔ Dentro del presupuesto.\n');
}

if (import.meta.main) main();
