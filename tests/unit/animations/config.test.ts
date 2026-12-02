import { describe, expect, it } from 'vitest';
import { MEDIA, MOTION } from '@/lib/animations/config';
import { assertGpuSafe } from '@/lib/animations/guards';
import { isBelowFold, parallaxRange, pointerOffset } from '@/lib/animations/viewport';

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

describe('estilo "landing cuidada" (Awwwards / Lapa Ninja)', () => {
  type Preset = { duration: number; ease: string };
  const presets = Object.entries(MOTION).flatMap(([name, value]) =>
    typeof value === 'object' && 'duration' in value ? [[name, value as Preset] as const] : [],
  );

  it('ninguna animación dura más de 0,7 s', () => {
    expect(presets.length).toBeGreaterThan(5);
    for (const [name, preset] of presets) expect(preset.duration, name).toBeLessThanOrEqual(0.7);
  });

  it('solo eases suaves: power2.out o power3.out (sin rebotes)', () => {
    for (const [name, preset] of presets) {
      expect(['power2.out', 'power3.out'], name).toContain(preset.ease);
    }
  });

  it('valores de la propuesta aprobada', () => {
    expect(MOTION.pop).toMatchObject({ scale: 0.94, ease: 'power3.out' });
    expect(MOTION.words).toMatchObject({ duration: 0.6, stagger: 0.04 });
    expect(MOTION.mediaZoom).toMatchObject({ scale: 1.08, duration: 0.7 });
    expect(MOTION.heroZoom).toMatchObject({ frameScale: 1.12, pinViewport: 0.9 });
    expect(MOTION.parallax.amplitude).toBe(80);
    expect(MOTION.pointer.max).toBe(6);
    // La banda ya no es de GSAP: va en bucle con CSS (ver global.css y el E2E del marquee).
    expect(MOTION).not.toHaveProperty('marquee');
    expect(MOTION.serviceParallax).toMatchObject({ yPercent: 8, scrub: 0.5 });
    expect(MOTION.manifesto).toMatchObject({ xPercent: 14, scrub: 0.5 });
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

describe('pointerOffset', () => {
  const rect = { left: 0, top: 0, width: 200, height: 100 } as DOMRect;

  it('desplaza hasta ±max según la posición del cursor respecto al centro', () => {
    expect(pointerOffset(100, 50, rect, 6)).toEqual({ x: 0, y: 0 });
    expect(pointerOffset(200, 100, rect, 6)).toEqual({ x: 6, y: 6 });
    expect(pointerOffset(0, 0, rect, 6)).toEqual({ x: -6, y: -6 });
  });

  it('se limita a ±max aunque el cursor salga del área', () => {
    expect(pointerOffset(1000, -1000, rect, 6)).toEqual({ x: 6, y: -6 });
  });
});
