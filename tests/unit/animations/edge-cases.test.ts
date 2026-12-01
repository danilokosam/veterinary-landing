// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { registerAnimations } from '@/lib/animations/register';
import {
  animateHeroScroll,
  animateHighlights,
  animateMarquee,
  animateSteps,
  animateStepsProgress,
  animateTeamParallax,
} from '@/lib/animations/sections';
import type { GsapFull, GsapLike } from '@/lib/animations/types';
import { createFakeGsap, stubRectTop } from './fake-gsap';

const gsapOf = (fake: ReturnType<typeof createFakeGsap>) => fake.gsap as unknown as GsapLike;
const html = (markup: string) => {
  document.body.innerHTML = markup;
  return document.body.firstElementChild as HTMLElement;
};

describe('casos límite: bloques incompletos no animan nada ni lanzan', () => {
  let fake: ReturnType<typeof createFakeGsap>;
  beforeEach(() => {
    fake = createFakeGsap();
    stubRectTop(5000);
  });
  afterEach(() => vi.restoreAllMocks());

  it.each([
    ['marquee sin pista', () => animateMarquee(gsapOf(fake), html('<div data-marquee></div>'))],
    [
      'pasos sin línea de progreso',
      () => animateStepsProgress(gsapOf(fake), html('<section></section>')),
    ],
    ['hero vacío', () => animateHeroScroll(gsapOf(fake), html('<section id="inicio"></section>'))],
    ['pasos sin lista', () => animateSteps(gsapOf(fake), html('<section></section>'))],
    [
      'pasos sin iconos ni números',
      () => animateSteps(gsapOf(fake), html('<section><ol data-steps></ol></section>')),
    ],
    ['destacados vacíos', () => animateHighlights(gsapOf(fake), html('<section></section>'))],
    [
      'decoración sin velocidad',
      () => animateTeamParallax(gsapOf(fake), html('<section><span data-decor></span></section>')),
    ],
    [
      'decoración del hero sin velocidad',
      () => animateHeroScroll(gsapOf(fake), html('<section><span data-decor></span></section>')),
    ],
  ])('%s', (_name, run) => {
    expect(run).not.toThrow();
    expect(fake.calls).toEqual([]);
  });

  it('destacados sin [data-highlights]: usan la sección como disparador', () => {
    const section = html('<section><div data-highlight></div></section>');
    animateHighlights(gsapOf(fake), section);
    expect(fake.calls[0]?.vars).toMatchObject({ scrollTrigger: { trigger: section } });
  });

  it('línea de progreso sin [data-steps]: usa la sección como disparador', () => {
    const section = html('<section><div data-steps-progress></div></section>');
    animateStepsProgress(gsapOf(fake), section);
    expect(fake.calls[0]?.vars).toMatchObject({ scrollTrigger: { trigger: section } });
  });
});

describe('marquee: aceleración con la velocidad del scroll', () => {
  it('acelera al hacer scroll y vuelve a 1× al terminar', () => {
    const fake = createFakeGsap();
    animateMarquee(gsapOf(fake), html('<div data-marquee><div data-marquee-track></div></div>'));
    const scrollTrigger = fake.calls[0]?.vars['scrollTrigger'] as {
      onUpdate: (self: { getVelocity(): number }) => void;
    };

    scrollTrigger.onUpdate({ getVelocity: () => 800 });
    const boost = fake.calls[1]?.vars as { timeScale: number; onComplete: () => void };
    expect(boost.timeScale).toBe(3);

    boost.onComplete();
    expect(fake.calls[2]?.vars).toMatchObject({ timeScale: 1 });
  });
});

describe('registerAnimations: ciclo de vida del hero y del escritorio', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    Object.defineProperty(window, 'scrollY', { value: 0, configurable: true });
  });

  const HERO =
    '<section id="inicio"><div data-hero-text></div><img data-hero-image alt=""></section>';

  it('si la página ya carga con scroll (p. ej. /#cita), monta la salida del hero de inmediato', () => {
    document.body.innerHTML = HERO;
    Object.defineProperty(window, 'scrollY', { value: 600, configurable: true });
    const fake = createFakeGsap();
    registerAnimations(fake.gsap as unknown as GsapFull, {}, document);
    fake.mmCallbacks[0]?.fn();
    expect(fake.calls.some((c) => c.targets[0]?.closest('#inicio'))).toBe(true);
  });

  it('la limpieza de matchMedia quita el listener y revierte el hero', () => {
    document.body.innerHTML = HERO;
    const fake = createFakeGsap();
    const heroRevert = vi.fn();
    fake.gsap.context.mockImplementation((fn: () => void) => {
      fn();
      return { revert: heroRevert };
    });
    registerAnimations(fake.gsap as unknown as GsapFull, {}, document);
    const cleanup = fake.mmCallbacks[0]?.fn() as unknown as () => void;

    // Sin scroll todavía: limpiar no revierte nada y el listener desaparece.
    cleanup();
    window.dispatchEvent(new Event('scroll'));
    expect(fake.calls.some((c) => c.targets[0]?.closest('#inicio'))).toBe(false);

    // Con el hero montado, limpiar lo revierte.
    const fake2 = createFakeGsap();
    fake2.gsap.context.mockImplementation((fn: () => void) => {
      fn();
      return { revert: heroRevert };
    });
    registerAnimations(fake2.gsap as unknown as GsapFull, {}, document);
    const cleanup2 = fake2.mmCallbacks[0]?.fn() as unknown as () => void;
    window.dispatchEvent(new Event('scroll'));
    cleanup2();
    expect(heroRevert).toHaveBeenCalled();
  });

  it('en escritorio monta la línea de progreso de los pasos', () => {
    document.body.innerHTML =
      '<section id="como-funciona"><ol data-steps></ol><div data-steps-progress></div></section>';
    const fake = createFakeGsap();
    registerAnimations(fake.gsap as unknown as GsapFull, {}, document);
    fake.mmCallbacks[1]?.fn();
    expect(fake.calls[0]?.targets[0]?.hasAttribute('data-steps-progress')).toBe(true);
  });

  it('en escritorio, sin sección de pasos, no hace nada', () => {
    document.body.innerHTML = '<main></main>';
    const fake = createFakeGsap();
    registerAnimations(fake.gsap as unknown as GsapFull, {}, document);
    expect(() => fake.mmCallbacks[1]?.fn()).not.toThrow();
    expect(fake.calls).toEqual([]);
  });
});
