// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { assertGpuSafe } from '@/lib/animations/guards';
import {
  animateHighlights,
  animateReveals,
  animateSteps,
  animateTeamParallax,
} from '@/lib/animations/sections';
import type { GsapLike } from '@/lib/animations/types';
import { createFakeGsap, stubRectTop } from './fake-gsap';

const FIXTURE = `
  <section id="servicios"><ul data-highlights>
    ${'<li data-highlight><img alt=""></li>'.repeat(4)}
  </ul></section>
  <section id="como-funciona"><ol data-steps>
    ${[1, 2, 3, 4]
      .map(
        (n) => `<li data-step><span data-step-icon></span><span data-step-line></span>
          <span data-step-number>${n}</span><h3>Paso</h3><p>Texto</p></li>`,
      )
      .join('')}
  </ol></section>
  <section id="equipo">
    <div data-reveal>Texto</div>
    <span data-decor data-parallax-speed="0.6"></span>
    <span data-decor data-parallax-speed="0.3"></span>
    <img data-team-photo alt="">
  </section>
`;

const section = (id: string) => document.getElementById(id) as HTMLElement;

describe('animaciones por sección', () => {
  let fake: ReturnType<typeof createFakeGsap>;

  beforeEach(() => {
    document.body.innerHTML = FIXTURE;
    fake = createFakeGsap();
  });
  afterEach(() => vi.restoreAllMocks());

  describe('con la sección por debajo del fold', () => {
    beforeEach(() => stubRectTop(5000));

    it('franja: entrada escalonada y una sola vez', () => {
      animateHighlights(fake.gsap as unknown as GsapLike, section('servicios'));
      expect(fake.calls).toHaveLength(1);
      const [call] = fake.calls;
      expect(call?.method).toBe('from');
      expect(call?.targets).toHaveLength(4);
      expect(call?.vars).toMatchObject({
        y: 24,
        opacity: 0,
        stagger: 0.08,
        scrollTrigger: { once: true },
      });
    });

    it('pasos: línea temporal con escala 0.94 en iconos y números y dibujo de la línea', () => {
      animateSteps(fake.gsap as unknown as GsapLike, section('como-funciona'));
      const timeline = fake.calls.find((c) => c.method === 'timeline');
      expect(timeline?.vars).toMatchObject({ scrollTrigger: { once: true } });

      const icons = fake.calls.find((c) => c.targets[0]?.hasAttribute('data-step-icon'));
      const numbers = fake.calls.find((c) => c.targets[0]?.hasAttribute('data-step-number'));
      const lines = fake.calls.find((c) => c.targets[0]?.hasAttribute('data-step-line'));
      expect(icons?.vars).toMatchObject({ scale: 0.94, opacity: 0 });
      expect(numbers?.vars).toMatchObject({ scale: 0.94, opacity: 0 });
      expect(numbers?.targets).toHaveLength(4);
      expect(lines?.vars).toMatchObject({ scaleX: 0 });
    });

    it('revelados genéricos: cada [data-reveal] entra una vez', () => {
      animateReveals(fake.gsap as unknown as GsapLike, document);
      expect(fake.calls).toHaveLength(1);
      expect(fake.calls[0]?.vars).toMatchObject({
        y: 24,
        opacity: 0,
        scrollTrigger: { once: true },
      });
    });
  });

  describe('con la sección ya visible (el usuario hizo scroll antes de cargar GSAP)', () => {
    beforeEach(() => stubRectTop(100));

    it('no oculta contenido que el usuario ya está viendo', () => {
      animateHighlights(fake.gsap as unknown as GsapLike, section('servicios'));
      animateSteps(fake.gsap as unknown as GsapLike, section('como-funciona'));
      animateReveals(fake.gsap as unknown as GsapLike, document);
      expect(fake.calls).toEqual([]);
    });
  });

  it('equipo: parallax con scrub 0.5 solo en la decoración, nunca en la foto', () => {
    stubRectTop(100);
    animateTeamParallax(fake.gsap as unknown as GsapLike, section('equipo'));
    expect(fake.calls).toHaveLength(2);
    for (const call of fake.calls) {
      expect(call.method).toBe('fromTo');
      expect(call.targets[0]?.hasAttribute('data-decor')).toBe(true);
      expect(call.vars).toMatchObject({ ease: 'none', scrollTrigger: { scrub: 0.5 } });
    }
    expect(fake.calls.some((c) => c.targets.some((t) => t.tagName === 'IMG'))).toBe(false);
    // Velocidad 0.6 se desplaza más que 0.3.
    const [fast, slow] = fake.calls;
    expect(Math.abs(Number(fast?.vars['y']))).toBeGreaterThan(Math.abs(Number(slow?.vars['y'])));
  });

  it('ningún tween anima propiedades que no sean transform u opacity', () => {
    stubRectTop(5000);
    const gsap = fake.gsap as unknown as GsapLike;
    animateHighlights(gsap, section('servicios'));
    animateSteps(gsap, section('como-funciona'));
    animateTeamParallax(gsap, section('equipo'));
    animateReveals(gsap, document);
    expect(fake.calls.length).toBeGreaterThan(5);
    for (const call of fake.calls.filter((c) => c.method !== 'timeline')) {
      expect(() => assertGpuSafe(call.vars)).not.toThrow();
      if (call.fromVars) expect(() => assertGpuSafe(call.fromVars ?? {})).not.toThrow();
    }
  });
});
