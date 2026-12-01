import { describe, expect, it } from 'vitest';
import { assertGpuSafe } from '@/lib/animations/guards';

describe('assertGpuSafe', () => {
  it('admite solo transform (x, y, scale, rotation…) y opacity, más claves de configuración', () => {
    expect(() =>
      assertGpuSafe({
        x: 10,
        y: 24,
        scale: 0.94,
        scaleX: 0,
        rotation: 5,
        opacity: 0,
        duration: 0.6,
        ease: 'power2.out',
        stagger: 0.08,
        delay: 0.1,
        clearProps: 'transform,opacity',
        transformOrigin: 'center',
        scrollTrigger: { trigger: 'x', once: true },
      }),
    ).not.toThrow();
  });

  it.each([
    'width',
    'height',
    'top',
    'left',
    'right',
    'bottom',
    'margin',
    'marginTop',
    'padding',
    'boxShadow',
    'filter',
    'backgroundColor',
    'autoAlpha',
  ])('prohíbe animar "%s"', (prop) => {
    expect(() => assertGpuSafe({ [prop]: 10 })).toThrow(new RegExp(prop));
  });
});
