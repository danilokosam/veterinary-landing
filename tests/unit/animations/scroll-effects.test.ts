// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { assertGpuSafe } from '@/lib/animations/guards';
import {
  animateHeadings,
  animateHeroScroll,
  animateHighlights,
  animateMarquee,
  animateScrollProgress,
  animateStepsProgress,
} from '@/lib/animations/sections';
import type { GsapLike } from '@/lib/animations/types';
import { velocityToTimeScale } from '@/lib/animations/viewport';
import { createFakeGsap, stubRectTop } from './fake-gsap';

const FIXTURE = `
  <div data-scroll-progress></div>
  <section id="inicio">
    <div data-hero-text><h1>Titular</h1></div>
    <div data-hero-visual><img data-hero-image alt=""></div>
    <span data-decor data-parallax-speed="0.5"></span>
  </section>
  <section id="servicios"><ul data-highlights>
    ${'<li data-highlight><div data-highlight-media><img alt=""></div></li>'.repeat(4)}
  </ul></section>
  <section id="como-funciona">
    <h2 data-split><span data-word>Cuatro</span> <span data-word>pasos</span></h2>
    <ol data-steps><li data-step></li></ol>
    <div data-steps-progress></div>
  </section>
  <div data-marquee><div data-marquee-track></div></div>
`;

const el = (selector: string) => document.querySelector(selector) as HTMLElement;
const gsapOf = (fake: ReturnType<typeof createFakeGsap>) => fake.gsap as unknown as GsapLike;

describe('efectos de scroll "de gran marca"', () => {
  let fake: ReturnType<typeof createFakeGsap>;

  beforeEach(() => {
    document.body.innerHTML = FIXTURE;
    fake = createFakeGsap();
  });
  afterEach(() => vi.restoreAllMocks());

  it('barra de progreso: scaleX 0 → 1 ligada a todo el documento', () => {
    animateScrollProgress(gsapOf(fake), el('[data-scroll-progress]'));
    expect(fake.calls).toHaveLength(1);
    expect(fake.calls[0]?.fromVars).toMatchObject({ scaleX: 0 });
    expect(fake.calls[0]?.vars).toMatchObject({
      scaleX: 1,
      ease: 'none',
      scrollTrigger: { start: 'top top', end: 'bottom bottom', scrub: true },
    });
  });

  it('salida del hero: zoom de la foto, texto que sube y decoración en parallax (scrub)', () => {
    animateHeroScroll(gsapOf(fake), el('#inicio'));
    const byTarget = (selector: string) => fake.calls.find((c) => c.targets[0]?.matches(selector));

    expect(byTarget('[data-hero-image]')?.vars).toMatchObject({ scale: expect.any(Number) });
    const text = byTarget('[data-hero-text]')?.vars;
    expect(text).toMatchObject({ y: expect.any(Number) });
    // Nunca desaparece del todo: sigue siendo legible mientras sale.
    expect(Number(text?.['opacity'])).toBeGreaterThan(0);
    expect(byTarget('[data-decor]')).toBeDefined();

    for (const call of fake.calls) {
      expect(call.method).toBe('to'); // parte del estado natural: nada se oculta de antemano
      expect(call.vars).toMatchObject({
        ease: 'none',
        scrollTrigger: { scrub: expect.anything() },
      });
    }
  });

  it('titulares: palabras que suben desde una máscara, solo bajo el fold', () => {
    stubRectTop(5000);
    animateHeadings(gsapOf(fake), document);
    expect(fake.calls).toHaveLength(1);
    expect(fake.calls[0]?.targets).toHaveLength(2);
    expect(fake.calls[0]?.vars).toMatchObject({ yPercent: 110, scrollTrigger: { once: true } });

    vi.restoreAllMocks();
    stubRectTop(10);
    const visible = createFakeGsap();
    animateHeadings(gsapOf(visible), document);
    expect(visible.calls).toEqual([]);
  });

  it('destacados: además de subir, la foto hace zoom-out dentro de la tarjeta', () => {
    stubRectTop(5000);
    animateHighlights(gsapOf(fake), el('#servicios'));
    const zoom = fake.calls.find((c) => c.targets[0]?.hasAttribute('data-highlight-media'));
    expect(zoom?.targets).toHaveLength(4);
    expect(zoom?.vars).toMatchObject({ scale: 1.15, scrollTrigger: { once: true } });
  });

  it('pasos: línea de progreso con scrub', () => {
    animateStepsProgress(gsapOf(fake), el('#como-funciona'));
    expect(fake.calls[0]?.targets[0]?.hasAttribute('data-steps-progress')).toBe(true);
    expect(fake.calls[0]?.fromVars).toMatchObject({ scaleX: 0 });
    expect(fake.calls[0]?.vars).toMatchObject({ scaleX: 1, scrollTrigger: { scrub: 0.5 } });
  });

  it('marquee: bucle infinito en xPercent que se pausa fuera de pantalla', () => {
    animateMarquee(gsapOf(fake), el('[data-marquee]'));
    expect(fake.calls[0]?.method).toBe('to');
    expect(fake.calls[0]?.vars).toMatchObject({
      xPercent: -50,
      repeat: -1,
      ease: 'none',
      scrollTrigger: { toggleActions: 'play pause resume pause' },
    });
  });

  it('todos los efectos usan solo transform/opacity', () => {
    stubRectTop(5000);
    const gsap = gsapOf(fake);
    animateScrollProgress(gsap, el('[data-scroll-progress]'));
    animateHeroScroll(gsap, el('#inicio'));
    animateHeadings(gsap, document);
    animateHighlights(gsap, el('#servicios'));
    animateStepsProgress(gsap, el('#como-funciona'));
    animateMarquee(gsap, el('[data-marquee]'));
    for (const call of fake.calls.filter((c) => c.method !== 'timeline')) {
      expect(() => assertGpuSafe(call.vars)).not.toThrow();
      if (call.fromVars) expect(() => assertGpuSafe(call.fromVars ?? {})).not.toThrow();
    }
  });
});

describe('velocityToTimeScale', () => {
  it('acelera el marquee con la velocidad del scroll, con tope', () => {
    expect(velocityToTimeScale(0)).toBe(1);
    expect(velocityToTimeScale(400)).toBe(2);
    expect(velocityToTimeScale(-400)).toBe(2);
    expect(velocityToTimeScale(1e6)).toBe(4);
  });
});
