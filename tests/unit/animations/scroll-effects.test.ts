// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MOTION } from '@/lib/animations/config';
import { assertGpuSafe } from '@/lib/animations/guards';
import {
  animateHeadings,
  animateHeroScroll,
  animateHighlights,
  animateManifesto,
  animateMarquee,
  animateScrollProgress,
  animateStepsProgress,
} from '@/lib/animations/sections';
import type { GsapLike } from '@/lib/animations/types';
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
  <section data-manifesto>
    <span data-manifesto-line="1">Miramos</span>
    <span data-manifesto-line="-1">Escuchamos</span>
    <span data-manifesto-line="1">Cuidamos</span>
  </section>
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
    expect(zoom?.vars).toMatchObject({ scale: 1.08, scrollTrigger: { once: true } });
  });

  it('pasos: línea de progreso con scrub', () => {
    animateStepsProgress(gsapOf(fake), el('#como-funciona'));
    expect(fake.calls[0]?.targets[0]?.hasAttribute('data-steps-progress')).toBe(true);
    expect(fake.calls[0]?.fromVars).toMatchObject({ scaleX: 0 });
    expect(fake.calls[0]?.vars).toMatchObject({ scaleX: 1, scrollTrigger: { scrub: 0.5 } });
  });

  it('marquee (opción A): solo se mueve con el scroll, ligado con scrub, sin bucle', () => {
    animateMarquee(gsapOf(fake), el('[data-marquee]'));
    expect(fake.calls).toHaveLength(1);
    expect(fake.calls[0]?.method).toBe('fromTo');
    expect(fake.calls[0]?.fromVars).toMatchObject({ xPercent: 0 });
    expect(fake.calls[0]?.vars).toMatchObject({
      xPercent: -25,
      ease: 'none',
      scrollTrigger: { start: 'top bottom', end: 'bottom top', scrub: 0.5 },
    });
    expect(fake.calls[0]?.vars).not.toHaveProperty('repeat');
  });

  it('manifiesto: cada palabra cruza en sentido alterno, ligada al scroll y sin bucle', () => {
    animateManifesto(gsapOf(fake), el('[data-manifesto]'));
    expect(fake.calls).toHaveLength(3);
    const { xPercent, scrub } = MOTION.manifesto;
    fake.calls.forEach((call, index) => {
      const dir = index % 2 === 0 ? 1 : -1;
      expect(call.method).toBe('fromTo');
      expect(call.targets[0]?.hasAttribute('data-manifesto-line')).toBe(true);
      expect(call.fromVars).toMatchObject({ xPercent: dir * xPercent });
      expect(call.vars).toMatchObject({
        xPercent: -dir * xPercent,
        ease: 'none',
        scrollTrigger: { start: 'top bottom', end: 'bottom top', scrub },
      });
      expect(call.vars).not.toHaveProperty('repeat');
    });
  });

  it('manifiesto: el punto medio del recorrido es la posición del HTML estático', () => {
    animateManifesto(gsapOf(fake), el('[data-manifesto]'));
    for (const call of fake.calls) {
      expect(Number(call.fromVars?.['xPercent']) + Number(call.vars['xPercent'])).toBe(0);
    }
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
    animateManifesto(gsap, el('[data-manifesto]'));
    for (const call of fake.calls.filter((c) => c.method !== 'timeline')) {
      expect(() => assertGpuSafe(call.vars)).not.toThrow();
      if (call.fromVars) expect(() => assertGpuSafe(call.fromVars ?? {})).not.toThrow();
    }
  });
});
