import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync('src/styles/global.css', 'utf8');
const band = readFileSync('src/components/sections/BandaMarquee.astro', 'utf8');

describe('banda de mascotas (marquee): bucle automático e infinito', () => {
  it('la animación CSS es lineal, infinita y recorre media pista (contenido duplicado)', () => {
    expect(css).toMatch(/--animate-marquee:\s*marquee\s+\d+s\s+linear\s+infinite;/);
    expect(css).toMatch(/@keyframes marquee\s*\{[\s\S]*?translateX\(-50%\)/);
  });

  it('solo se mueve con movimiento permitido (motion-safe) y es la única animación infinita', () => {
    expect(band).toContain('motion-safe:animate-marquee');
    const infinite = [...css.matchAll(/--animate-[\w-]+:[^;]*\binfinite\b/g)].map((m) => m[0]);
    expect(infinite).toHaveLength(1);
  });
});
