// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MEDIA } from '@/lib/animations/config';
import { assertGpuSafe } from '@/lib/animations/guards';
import { registerAnimations } from '@/lib/animations/register';
import {
  animateFooter,
  animateFormEntrance,
  animateHeroPointer,
  animateStars,
  animateTeamEntrance,
} from '@/lib/animations/sections';
import type { GsapFull, GsapLike, GsapPointer } from '@/lib/animations/types';
import { createFakeGsap, stubRectTop } from './fake-gsap';

const FIXTURE = `
  <section id="inicio"><div data-decor-layer></div></section>
  <section id="equipo">
    <div data-team-photo-frame><img data-team-photo alt=""></div>
    <p data-team-item>Bio</p>
    <ul><li data-team-item><svg data-check></svg>Colegiada</li><li data-team-item><svg data-check></svg>Máster</li></ul>
  </section>
  <section id="opiniones"><span data-star></span><span data-star></span><span data-star></span></section>
  <section id="cita"><li data-benefit>Uno</li><li data-benefit>Dos</li></section>
  <footer id="contacto"><div data-footer-col></div><div data-footer-col></div><div data-footer-col></div></footer>
`;

const el = (selector: string) => document.querySelector(selector) as HTMLElement;
const gsapOf = (fake: ReturnType<typeof createFakeGsap>) => fake.gsap as unknown as GsapLike;
const byAttr = (fake: ReturnType<typeof createFakeGsap>, attr: string) =>
  fake.calls.find((c) => c.targets[0]?.hasAttribute(attr));

describe('micro-interacciones de entrada (once, ≤ 0,7 s, power2/3.out)', () => {
  let fake: ReturnType<typeof createFakeGsap>;
  beforeEach(() => {
    document.body.innerHTML = FIXTURE;
    fake = createFakeGsap();
    stubRectTop(5000);
  });
  afterEach(() => vi.restoreAllMocks());

  it('equipo: el marco de la foto sube, la foto pasa de 1,06 a 1 y el texto entra escalonado', () => {
    animateTeamEntrance(gsapOf(fake), el('#equipo'));
    expect(byAttr(fake, 'data-team-photo-frame')?.vars).toMatchObject({
      y: 32,
      opacity: 0,
      duration: 0.7,
      ease: 'power3.out',
      scrollTrigger: { once: true },
    });
    expect(byAttr(fake, 'data-team-photo')?.vars).toMatchObject({ scale: 1.06, duration: 0.7 });
    const items = byAttr(fake, 'data-team-item');
    expect(items?.targets).toHaveLength(3);
    expect(items?.vars).toMatchObject({ y: 12, opacity: 0, duration: 0.45 });
    expect(byAttr(fake, 'data-check')?.vars).toMatchObject({ scale: 0.9, opacity: 0 });
  });

  it('testimonios: estrellas escalonadas (0,3 s, stagger 0,04)', () => {
    animateStars(gsapOf(fake), el('#opiniones'));
    expect(fake.calls[0]?.targets).toHaveLength(3);
    expect(fake.calls[0]?.vars).toMatchObject({
      scale: 0.8,
      opacity: 0,
      duration: 0.3,
      stagger: 0.04,
      scrollTrigger: { once: true },
    });
  });

  it('formulario: beneficios desde la izquierda (x −8)', () => {
    animateFormEntrance(gsapOf(fake), el('#cita'));
    expect(fake.calls[0]?.targets).toHaveLength(2);
    expect(fake.calls[0]?.vars).toMatchObject({ x: -8, opacity: 0, scrollTrigger: { once: true } });
  });

  it('footer: columnas escalonadas en 0,5 s', () => {
    animateFooter(gsapOf(fake), el('#contacto'));
    expect(fake.calls[0]?.targets).toHaveLength(3);
    expect(fake.calls[0]?.vars).toMatchObject({ y: 24, opacity: 0, duration: 0.5 });
  });

  it('todas usan solo transform/opacity y duran ≤ 0,7 s', () => {
    const gsap = gsapOf(fake);
    animateTeamEntrance(gsap, el('#equipo'));
    animateStars(gsap, el('#opiniones'));
    animateFormEntrance(gsap, el('#cita'));
    animateFooter(gsap, el('#contacto'));
    for (const call of fake.calls) {
      expect(() => assertGpuSafe(call.vars)).not.toThrow();
      expect(Number(call.vars['duration'])).toBeLessThanOrEqual(0.7);
    }
  });

  it('nada se anima si el bloque ya está a la vista', () => {
    vi.restoreAllMocks();
    stubRectTop(10);
    const gsap = gsapOf(fake);
    animateTeamEntrance(gsap, el('#equipo'));
    animateStars(gsap, el('#opiniones'));
    animateFormEntrance(gsap, el('#cita'));
    animateFooter(gsap, el('#contacto'));
    expect(fake.calls).toEqual([]);
  });
});

describe('hero: la decoración sigue al cursor (±6 px)', () => {
  it('usa quickTo en x e y de la capa decorativa y se limpia', () => {
    document.body.innerHTML = FIXTURE;
    const fake = createFakeGsap();
    stubRectTop(0);
    const hero = el('#inicio');
    const cleanup = animateHeroPointer(fake.gsap as unknown as GsapPointer, hero);

    expect(fake.quickTos.map((q) => q.prop)).toEqual(['x', 'y']);
    for (const q of fake.quickTos) {
      expect(q.target.hasAttribute('data-decor-layer')).toBe(true);
      expect(q.vars).toMatchObject({ duration: 0.6, ease: 'power3.out' });
    }

    hero.dispatchEvent(new MouseEvent('pointermove', { clientX: 1e6, clientY: 1e6 }));
    expect(fake.quickTos[0]?.set).toHaveBeenLastCalledWith(6);

    cleanup();
    hero.dispatchEvent(new MouseEvent('pointermove', { clientX: 0, clientY: 0 }));
    expect(fake.quickTos[0]?.set).toHaveBeenCalledTimes(1);
    vi.restoreAllMocks();
  });

  it('se registra solo con movimiento permitido y puntero fino (desktop)', () => {
    document.body.innerHTML = FIXTURE;
    const fake = createFakeGsap();
    registerAnimations(fake.gsap as unknown as GsapFull, {}, document);
    const pointer = fake.mmCallbacks.find((m) => m.conditions === MEDIA.motionOKPointer);
    expect(MEDIA.motionOKPointer).toContain(MEDIA.motionOK);
    expect(MEDIA.motionOKPointer).toContain('(hover: hover)');
    expect(MEDIA.motionOKPointer).toContain('(pointer: fine)');
    const cleanup = pointer?.fn() as (() => void) | undefined;
    expect(fake.quickTos).toHaveLength(2);
    cleanup?.();
  });
});
