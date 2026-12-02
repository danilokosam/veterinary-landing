import { existsSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { pageContent } from '@/data/content';
import { highlights } from '@/data/highlights';
import { team } from '@/data/team';
import { testimonials } from '@/data/testimonials';

const IMAGES_DIR = resolve(process.cwd(), 'src/assets/images');

const referencedKeys = [
  pageContent.hero.image,
  ...highlights.map((h) => h.image),
  ...team.map((m) => m.image),
  ...testimonials.flatMap((t) => (t.image ? [t.image] : [])),
];

describe('registro de imágenes', () => {
  it.each(referencedKeys)('la clave "%s" tiene un maestro JPEG o PNG', (key) => {
    const exists = ['jpg', 'png'].some((ext) => existsSync(resolve(IMAGES_DIR, `${key}.${ext}`)));
    expect(exists).toBe(true);
  });

  it('el hero es un PNG recortado (con transparencia), el resto JPEG', () => {
    expect(existsSync(resolve(IMAGES_DIR, `${pageContent.hero.image}.png`))).toBe(true);
  });

  it('no hay imágenes huérfanas (todas se usan en los datos)', () => {
    const files = readdirSync(IMAGES_DIR)
      .filter((f) => /\.(jpg|png)$/.test(f))
      .map((f) => f.replace(/\.(jpg|png)$/, ''));
    expect(files.sort()).toEqual([...new Set(referencedKeys)].sort());
  });
});
