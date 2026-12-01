/**
 * Genera los subconjuntos de las fuentes self-hosted (CLAUDE.md §7, Tipografía).
 *
 *   npm run fonts:subset
 *
 * Lee los woff2 completos de `src/assets/fonts/original/`, conserva solo los glifos de
 * SUBSET_CHARS (ASCII + español + tipografía habitual) y escribe el resultado en
 * `src/assets/fonts/`. También sincroniza el `unicode-range` de los @font-face de
 * `src/styles/global.css`, para que cualquier glifo ausente use la fuente de respaldo.
 * Un test unitario falla si algún texto de `src/data/` usa un carácter no incluido.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const asciiPrintable = Array.from({ length: 0x7e - 0x20 + 1 }, (_, i) =>
  String.fromCharCode(0x20 + i),
).join('');

/** Caracteres incluidos en las fuentes. Añadir aquí cualquier glifo nuevo y regenerar. */
export const SUBSET_CHARS =
  asciiPrintable + 'ÁÉÍÓÚÜÑáéíóúüñ¡¿ºª€«»·…–—“”‘’•×°©®™→←↑↓★' + String.fromCharCode(0xa0);

/** "ABCa" → "U+41-43, U+61": rangos CSS compactos y ordenados. */
export function unicodeRangeOf(chars: string): string {
  const points = [...new Set([...chars].map((c) => c.codePointAt(0) ?? 0))].sort((a, b) => a - b);
  const ranges: string[] = [];
  let start = points[0];
  let prev = start;
  const hex = (n: number) => n.toString(16).toUpperCase();
  for (const point of [...points.slice(1), Number.NaN]) {
    if (start === undefined || prev === undefined) break;
    if (point === prev + 1) {
      prev = point;
      continue;
    }
    ranges.push(start === prev ? `U+${hex(start)}` : `U+${hex(start)}-${hex(prev)}`);
    start = point;
    prev = point;
  }
  return ranges.join(', ');
}

const FONTS = ['fraunces-latin-wght-normal.woff2', 'inter-latin-wght-normal.woff2'];

async function main(): Promise<void> {
  const { default: subsetFont } = await import('subset-font');
  const dir = join('src', 'assets', 'fonts');

  for (const name of FONTS) {
    const original = readFileSync(join(dir, 'original', name));
    const subset = await subsetFont(original, SUBSET_CHARS, { targetFormat: 'woff2' });
    writeFileSync(join(dir, name), subset);
    const saved = Math.round((1 - subset.length / original.length) * 100);
    console.log(`${name}: ${original.length} B → ${subset.length} B (−${saved} %)`);
  }

  const cssPath = join('src', 'styles', 'global.css');
  const css = readFileSync(cssPath, 'utf8');
  // \s* : Prettier puede partir la declaración en varias líneas.
  const synced = css.replace(
    /unicode-range:\s*[^;]+;/g,
    `unicode-range: ${unicodeRangeOf(SUBSET_CHARS)};`,
  );
  writeFileSync(cssPath, synced);
  console.log('unicode-range sincronizado en src/styles/global.css');
}

if (import.meta.main) await main();
