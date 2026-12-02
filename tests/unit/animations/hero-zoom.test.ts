// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MEDIA, MOTION } from '@/lib/animations/config';
import { assertGpuSafe } from '@/lib/animations/guards';
import { registerAnimations } from '@/lib/animations/register';
import { animateHeroZoom } from '@/lib/animations/sections';
import type { GsapFull, GsapLike } from '@/lib/animations/types';
import { createFakeGsap } from './fake-gsap';

const FIXTURE = `
  <header data-nav data-nav-theme="dark"></header>
  <div data-hero-zoom><section id="inicio">
    <div data-hero-text><h1>Titular</h1></div>
    <div data-hero-visual>
      <div data-hero-frame><img data-hero-image alt=""></div>
      <div data-decor-layer></div>
      <div data-hero-badge></div>
    </div>
    <div data-hero-bottom></div>
    <div data-hero-paw></div>
    <div data-hero-cover></div>
  </section></div>`;

type Call = ReturnType<typeof createFakeGsap>['calls'][number];

describe('animateHeroZoom: acercamiento suave + patita hacia Servicios (escritorio)', () => {
  let fake: ReturnType<typeof createFakeGsap>;
  const hero = () => document.getElementById('inicio') as HTMLElement;
  const nav = () => document.querySelector('[data-nav]') as HTMLElement;
  const byTarget = (selector: string): Call | undefined =>
    fake.calls.find((c) => c.targets[0]?.matches(selector));
  const scrollTrigger = () =>
    fake.calls.find((c) => c.method === 'timeline')?.vars['scrollTrigger'] as Record<
      string,
      unknown
    >;

  beforeEach(() => {
    document.body.innerHTML = FIXTURE;
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 900 });
    fake = createFakeGsap();
    animateHeroZoom(fake.gsap as unknown as GsapLike, hero());
  });
  afterEach(() => vi.restoreAllMocks());

  it('una línea de tiempo ligada al scroll, disparada por el envoltorio (no sticky)', () => {
    const st = scrollTrigger();
    // Si se midiera el hero, ya pegado arriba tras el primer scroll, el inicio se desplazaría.
    expect(st['trigger']).toBe(document.querySelector('[data-hero-zoom]'));
    expect(st).toMatchObject({
      start: 'top top',
      scrub: MOTION.heroZoom.scrub,
      invalidateOnRefresh: true,
    });
    expect((st['end'] as () => string)()).toBe(`+=${MOTION.heroZoom.pinViewport * 900}`);
  });

  it('el recorrido coincide con el separador de Hero.astro (misma altura en vh)', () => {
    const astro = readFileSync('src/components/sections/Hero.astro', 'utf8');
    expect(astro).toContain(`lg:motion-safe:h-[${MOTION.heroZoom.pinViewport * 100}vh]`);
  });

  it('el perro solo se acerca un poco: la foto no pierde calidad', () => {
    const vars = byTarget('[data-hero-frame]')?.vars ?? {};
    expect(vars).toMatchObject({ scale: MOTION.heroZoom.frameScale, ease: 'none' });
    expect(MOTION.heroZoom.frameScale).toBeLessThanOrEqual(1.15);
    expect(vars).not.toHaveProperty('x');
    expect(vars).not.toHaveProperty('y');
  });

  it('texto, adornos, tarjeta y franja inferior se desvanecen al principio', () => {
    expect(byTarget('[data-hero-text]')?.vars).toMatchObject({
      opacity: 0,
      y: MOTION.heroZoom.textY,
    });
    for (const selector of ['[data-decor-layer]', '[data-hero-badge]', '[data-hero-bottom]']) {
      expect(byTarget(selector)?.vars).toMatchObject({ opacity: 0, ease: 'none' });
    }
  });

  it('la patita aparece diminuta y sólida enseguida, y luego crece (vector: siempre nítida)', () => {
    const pawCalls = fake.calls.filter((c) => c.targets[0]?.matches('[data-hero-paw]'));
    const grow = pawCalls.find((c) => c.fromVars && 'scale' in c.fromVars);
    const fade = pawCalls.find((c) => c.fromVars && 'opacity' in c.fromVars);
    expect(grow?.fromVars).toEqual({ scale: MOTION.heroZoom.pawFrom });
    expect(grow?.vars).toMatchObject({ scale: 1, ease: 'none' });
    // Opaca casi al instante: una patita translúcida sobre la foto se ve turbia.
    expect(fade?.fromVars).toEqual({ opacity: 0 });
    expect(fade?.vars).toMatchObject({ opacity: 1, duration: MOTION.heroZoom.pawFade });
    expect(MOTION.heroZoom.pawFade).toBeLessThanOrEqual(0.1);
    // Se escala hacia abajo desde su tamaño real: nunca por encima de 1.
    expect(MOTION.heroZoom.pawFrom).toBeLessThan(0.1);
  });

  it('al final la pantalla queda en coral, el color de Servicios: transición sin corte', () => {
    expect(byTarget('[data-hero-cover]')?.vars).toMatchObject({ opacity: 1, ease: 'none' });
  });

  it('el nav pasa a coral cuando la patita ha llenado la pantalla, y vuelve al subir', () => {
    const onUpdate = scrollTrigger()['onUpdate'] as (self: { progress: number }) => void;
    onUpdate({ progress: 0.5 });
    expect(nav().dataset['navTheme']).toBe('dark');
    onUpdate({ progress: MOTION.heroZoom.coralAt });
    expect(nav().dataset['navTheme']).toBe('coral');
    onUpdate({ progress: 0.2 });
    expect(nav().dataset['navTheme']).toBe('dark');
  });

  it('nunca toca el titular ni la imagen, y solo anima transform/opacity', () => {
    const tweens = fake.calls.filter((c) => c.method !== 'timeline');
    expect(tweens.length).toBeGreaterThan(0);
    for (const call of tweens) {
      expect(call.targets[0]?.matches('h1, [data-hero-image]')).toBe(false);
      expect(() => assertGpuSafe(call.vars)).not.toThrow();
      if (call.fromVars) expect(() => assertGpuSafe(call.fromVars ?? {})).not.toThrow();
    }
  });
});

describe('animateHeroZoom: casos límite', () => {
  it('sin envoltorio usa el propio hero, y sin nav no falla', () => {
    document.body.innerHTML = '<section id="inicio"><div data-hero-frame></div></section>';
    const fake = createFakeGsap();
    const hero = document.getElementById('inicio') as HTMLElement;
    animateHeroZoom(fake.gsap as unknown as GsapLike, hero);
    const st = fake.calls.find((c) => c.method === 'timeline')?.vars['scrollTrigger'] as {
      trigger: Element;
      onUpdate: (self: { progress: number }) => void;
    };
    expect(st.trigger).toBe(hero);
    expect(() => st.onUpdate({ progress: 1 })).not.toThrow();
  });

  it('sin marco no anima nada', () => {
    document.body.innerHTML = '<section id="inicio"></section>';
    const fake = createFakeGsap();
    animateHeroZoom(
      fake.gsap as unknown as GsapLike,
      document.getElementById('inicio') as HTMLElement,
    );
    expect(fake.calls).toEqual([]);
  });
});

describe('registro del hero por tamaño de pantalla', () => {
  afterEach(() => vi.restoreAllMocks());

  const mount = (conditions: string) => {
    document.body.innerHTML = FIXTURE;
    const fake = createFakeGsap();
    const cleanup = registerAnimations(fake.gsap as unknown as GsapFull, {}, document);
    fake.mmCallbacks.find((c) => c.conditions === conditions)?.fn();
    const heroCalls = () => fake.calls.filter((c) => c.targets[0]?.closest('#inicio'));
    return { cleanup, heroCalls };
  };

  it('escritorio: la transición se monta en el primer scroll, no durante la carga', () => {
    const { cleanup, heroCalls } = mount(MEDIA.motionOKDesktop);
    expect(heroCalls()).toEqual([]);
    window.dispatchEvent(new Event('scroll'));
    expect(heroCalls().some((c) => c.targets[0]?.matches('[data-hero-paw]'))).toBe(true);
    cleanup();
  });

  it('móvil: se mantiene la salida suave (sin patita)', () => {
    expect(MEDIA.motionOKMobile).toContain(MEDIA.motionOK);
    expect(MEDIA.motionOKMobile).toContain('max-width: 1023.98px');
    const { cleanup, heroCalls } = mount(MEDIA.motionOKMobile);
    expect(heroCalls()).toEqual([]);
    window.dispatchEvent(new Event('scroll'));
    expect(heroCalls().some((c) => c.targets[0]?.matches('[data-hero-image]'))).toBe(true);
    expect(heroCalls().some((c) => c.targets[0]?.matches('[data-hero-paw]'))).toBe(false);
    cleanup();
  });
});
