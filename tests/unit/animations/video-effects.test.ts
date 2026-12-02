// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MOTION } from '@/lib/animations/config';
import { assertGpuSafe } from '@/lib/animations/guards';
import {
  animateServiceParallax,
  animateTeamName,
  animateTeamReveal,
  animateTestimonialsScroll,
  TESTIMONIAL_INDEX_EVENT,
} from '@/lib/animations/sections';
import type { GsapLike } from '@/lib/animations/types';
import { progressToIndex, scatterOffset } from '@/lib/animations/viewport';
import { createFakeGsap, stubRectTop } from './fake-gsap';

const gsapOf = (fake: ReturnType<typeof createFakeGsap>) => fake.gsap as unknown as GsapLike;
const html = (markup: string) => {
  document.body.innerHTML = markup;
  return document.body.firstElementChild as HTMLElement;
};
const gpuSafe = (fake: ReturnType<typeof createFakeGsap>) => {
  for (const call of fake.calls.filter((c) => c.method !== 'timeline')) {
    expect(() => assertGpuSafe(call.vars)).not.toThrow();
    if (call.fromVars) expect(() => assertGpuSafe(call.fromVars ?? {})).not.toThrow();
  }
};

describe('funciones puras', () => {
  it('scatterOffset: determinista, dentro de la amplitud y distinto por letra', () => {
    const amp = MOTION.teamName;
    const offsets = Array.from({ length: 16 }, (_, i) => scatterOffset(i, amp));
    expect(scatterOffset(3, amp)).toEqual(offsets[3]); // mismo índice → mismo resultado
    for (const o of offsets) {
      expect(Math.abs(o.x)).toBeLessThanOrEqual(amp.x);
      expect(Math.abs(o.y)).toBeLessThanOrEqual(amp.y);
      expect(Math.abs(o.rotation)).toBeLessThanOrEqual(amp.rotation);
    }
    expect(new Set(offsets.map((o) => Math.sign(o.x))).size).toBe(2); // a ambos lados
    expect(new Set(offsets.map((o) => o.x)).size).toBeGreaterThan(12);
  });

  it('progressToIndex: reparte el recorrido en tramos iguales y nunca se sale', () => {
    expect(progressToIndex(0, 3)).toBe(0);
    expect(progressToIndex(0.32, 3)).toBe(0);
    expect(progressToIndex(0.34, 3)).toBe(1);
    expect(progressToIndex(0.99, 3)).toBe(2);
    expect(progressToIndex(1, 3)).toBe(2);
    expect(progressToIndex(-0.2, 3)).toBe(0);
    expect(progressToIndex(0.5, 0)).toBe(0);
  });
});

describe('Servicios: la foto fija de cada tarjeta se desplaza dentro de su marco con el scroll', () => {
  let fake: ReturnType<typeof createFakeGsap>;
  beforeEach(() => {
    fake = createFakeGsap();
  });
  afterEach(() => vi.restoreAllMocks());

  it('parallax vertical simétrico por tarjeta, ligado al scroll; la imagen no cambia', () => {
    animateServiceParallax(
      gsapOf(fake),
      html(`<section><ul data-highlights>
        <li data-highlight><div data-service-parallax><img></div></li>
        <li data-highlight><div data-service-parallax><img></div></li>
      </ul></section>`),
    );
    expect(fake.calls).toHaveLength(2);
    const { yPercent, scrub } = MOTION.serviceParallax;
    for (const call of fake.calls) {
      expect(call.method).toBe('fromTo');
      expect(call.targets[0]?.hasAttribute('data-service-parallax')).toBe(true);
      expect(call.fromVars).toEqual({ yPercent: -yPercent });
      expect(call.vars).toMatchObject({
        yPercent,
        ease: 'none',
        scrollTrigger: { start: 'top bottom', end: 'bottom top', scrub },
      });
      // Disparador: su propia tarjeta (en móvil van en un carrusel horizontal).
      expect(
        (call.vars['scrollTrigger'] as { trigger: Element }).trigger.hasAttribute('data-highlight'),
      ).toBe(true);
    }
    gpuSafe(fake);
  });

  it('sin tarjetas no hace nada', () => {
    animateServiceParallax(gsapOf(fake), html('<section></section>'));
    expect(fake.calls).toEqual([]);
  });
});

describe('Equipo: letras que se juntan y foto que se destapa', () => {
  let fake: ReturnType<typeof createFakeGsap>;
  beforeEach(() => {
    fake = createFakeGsap();
  });
  afterEach(() => vi.restoreAllMocks());

  const SECTION = `<section>
    <h3 data-scatter aria-label="Dra. Ana"><span data-letter>D</span><span data-letter>r</span>
      <span data-letter>a</span></h3>
    <div data-team-photo-frame><img data-team-photo></div>
  </section>`;

  it('cada letra parte de su desorden (scatterOffset) y llega a su sitio con el scroll', () => {
    stubRectTop(5000);
    animateTeamName(gsapOf(fake), html(SECTION));
    const letters = fake.calls.filter((c) => c.targets[0]?.hasAttribute('data-letter'));
    expect(letters).toHaveLength(3);
    letters.forEach((call, i) => {
      expect(call.method).toBe('fromTo');
      expect(call.fromVars).toMatchObject({ ...scatterOffset(i, MOTION.teamName), opacity: 0 });
      expect(call.vars).toMatchObject({
        x: 0,
        y: 0,
        rotation: 0,
        opacity: 1,
        ease: 'none',
        scrollTrigger: { scrub: MOTION.teamName.scrub },
      });
    });
    gpuSafe(fake);
  });

  it('la foto se destapa: el marco crece y la foto se aleja, ligados al scroll', () => {
    stubRectTop(5000);
    animateTeamReveal(gsapOf(fake), html(SECTION));
    const frame = fake.calls.find((c) => c.targets[0]?.hasAttribute('data-team-photo-frame'));
    const photo = fake.calls.find((c) => c.targets[0]?.hasAttribute('data-team-photo'));
    expect(frame?.fromVars).toMatchObject({ scale: MOTION.teamReveal.frameFrom });
    expect(frame?.vars).toMatchObject({ scale: 1, ease: 'none' });
    expect(photo?.fromVars).toMatchObject({ scale: MOTION.teamReveal.photoFrom });
    expect(photo?.vars).toMatchObject({ scale: 1, ease: 'none' });
    expect(MOTION.teamReveal.frameFrom).toBeLessThan(1);
    expect(MOTION.teamReveal.photoFrom).toBeGreaterThan(1);
    gpuSafe(fake);
  });

  it('si ya está a la vista al cargar GSAP, no se toca (sin parpadeos)', () => {
    stubRectTop(0);
    animateTeamName(gsapOf(fake), html(SECTION));
    animateTeamReveal(gsapOf(fake), html(SECTION));
    expect(fake.calls).toEqual([]);
  });
});

describe('Opiniones: el scroll va activando cada opinión', () => {
  let fake: ReturnType<typeof createFakeGsap>;
  beforeEach(() => {
    fake = createFakeGsap();
  });
  afterEach(() => vi.restoreAllMocks());

  const SECTION = `<section><ul data-carousel>
    <li data-slide></li><li data-slide></li><li data-slide></li></ul></section>`;

  it('avisa con un evento solo cuando cambia la opinión que toca', () => {
    const section = html(SECTION);
    const seen: number[] = [];
    section.addEventListener(TESTIMONIAL_INDEX_EVENT, (e) =>
      seen.push((e as CustomEvent<number>).detail),
    );
    animateTestimonialsScroll(gsapOf(fake), section);
    const st = fake.calls.find((c) => c.method === 'timeline')?.vars['scrollTrigger'] as {
      trigger: Element;
      onUpdate: (self: { progress: number }) => void;
    };
    expect(st.trigger).toBe(section);
    expect(st).toMatchObject(MOTION.testimonialsScroll);
    for (const progress of [0.1, 0.2, 0.4, 0.5, 0.9, 0.95, 0.5]) st.onUpdate({ progress });
    expect(seen).toEqual([0, 1, 2, 1]);
  });

  it('con una sola opinión no hace nada', () => {
    animateTestimonialsScroll(
      gsapOf(fake),
      html('<section><ul><li data-slide></li></ul></section>'),
    );
    expect(fake.calls).toEqual([]);
  });
});
