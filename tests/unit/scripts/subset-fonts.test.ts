import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { clinic } from '@/data/clinic';
import { pageContent } from '@/data/content';
import { highlights } from '@/data/highlights';
import { navigation, primaryCta } from '@/data/navigation';
import { siteSeo } from '@/data/site';
import { steps } from '@/data/steps';
import { team } from '@/data/team';
import { testimonials } from '@/data/testimonials';
import { PET_TYPES, PREFERRED_TIMES, URGENCY_LEVELS } from '@/lib/whatsapp/schema';
import { SUBSET_CHARS, unicodeRangeOf } from '../../../scripts/subset-fonts';

/** Todas las cadenas de un valor (recursivo). */
const stringsOf = (value: unknown): string[] => {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(stringsOf);
  if (value && typeof value === 'object') return Object.values(value).flatMap(stringsOf);
  return [];
};

describe('subconjunto de fuentes', () => {
  it('incluye el ASCII imprimible y los caracteres del español', () => {
    for (const char of 'AZaz09 ¡¿ÁÉÍÓÚÜÑáéíóúüñ€«»“”–—…·') expect(SUBSET_CHARS).toContain(char);
  });

  it('cubre TODOS los caracteres de los textos de la web (si falla, añade el glifo y regenera)', () => {
    const text = stringsOf([
      clinic,
      pageContent,
      highlights,
      navigation,
      primaryCta,
      siteSeo,
      steps,
      team,
      testimonials,
      PET_TYPES,
      PREFERRED_TIMES,
      URGENCY_LEVELS,
    ]).join('');
    const missing = [...new Set(text)].filter((char) => !SUBSET_CHARS.includes(char));
    expect(missing).toEqual([]);
  });

  it('unicodeRangeOf agrupa los code points en rangos CSS ordenados', () => {
    expect(unicodeRangeOf('ABCDa ñ€')).toBe('U+20, U+41-44, U+61, U+F1, U+20AC');
  });

  it('el unicode-range de los @font-face coincide con el subconjunto (npm run fonts:subset)', () => {
    const css = readFileSync('src/styles/global.css', 'utf8');
    const faces = [
      ...css.matchAll(
        /font-family: '(Fraunces|Inter) Variable';[\s\S]*?unicode-range:\s*([^;]+);/g,
      ),
    ];
    expect(faces).toHaveLength(2);
    for (const [, , range] of faces) {
      expect(range?.replace(/\s+/g, ' ').trim()).toBe(unicodeRangeOf(SUBSET_CHARS));
    }
  });
});
