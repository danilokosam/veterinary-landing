import { describe, expect, it } from 'vitest';
import { MEDIA, MOTION } from '@/lib/animations/config';
import { assertGpuSafe } from '@/lib/animations/guards';
import { isBelowFold, parallaxRange } from '@/lib/animations/viewport';

describe('configuración de movimiento', () => {
  it('sigue la coreografía acordada en CLAUDE.md', () => {
    expect(MOTION.reveal).toMatchObject({ y: 24, stagger: 0.08 });
    expect(MOTION.pop.scale).toBe(0.94);
    expect(MOTION.parallax.scrub).toBe(0.5);
  });

  it('usa las media queries de prefers-reduced-motion', () => {
    expect(MEDIA.motionOK).toBe('(prefers-reduced-motion: no-preference)');
    expect(MEDIA.reduce).toBe('(prefers-reduced-motion: reduce)');
  });

  it('los presets solo contienen propiedades seguras para GPU', () => {
    const { reveal, pop, text } = MOTION;
    for (const preset of [reveal, pop, text]) expect(() => assertGpuSafe(preset)).not.toThrow();
  });
});

describe('isBelowFold', () => {
  const at = (top: number) => ({ getBoundingClientRect: () => ({ top }) }) as Element;

  it('es true solo si el elemento empieza por debajo del viewport', () => {
    expect(isBelowFold(at(900), 800)).toBe(true);
    expect(isBelowFold(at(800), 800)).toBe(true);
    expect(isBelowFold(at(799), 800)).toBe(false);
    expect(isBelowFold(at(-200), 800)).toBe(false);
  });
});

describe('parallaxRange', () => {
  it('desplaza de forma simétrica y proporcional a la velocidad', () => {
    expect(parallaxRange(0.5, 100)).toEqual({ from: 25, to: -25 });
    expect(parallaxRange(0, 100)).toEqual({ from: 0, to: -0 });
  });
});
