// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MEDIA } from '@/lib/animations/config';
import { registerAnimations } from '@/lib/animations/register';
import type { GsapFull } from '@/lib/animations/types';
import { createFakeGsap, stubRectTop } from './fake-gsap';

describe('registerAnimations', () => {
  afterEach(() => vi.restoreAllMocks());

  it('registra ScrollTrigger y monta todo bajo gsap.matchMedia(no-preference)', () => {
    const fake = createFakeGsap();
    const ScrollTrigger = { name: 'ScrollTrigger' };
    registerAnimations(fake.gsap as unknown as GsapFull, ScrollTrigger, document);

    expect(fake.gsap.registerPlugin).toHaveBeenCalledWith(ScrollTrigger);
    expect(fake.mmCallbacks[0]?.conditions).toBe(MEDIA.motionOK);
    // Efectos solo de escritorio (línea de progreso de los pasos), también sin movimiento reducido.
    expect(fake.mmCallbacks[1]?.conditions).toBe(MEDIA.motionOKDesktop);
    expect(MEDIA.motionOKDesktop).toContain(MEDIA.motionOK);
    expect(MEDIA.motionOKDesktop).toContain('min-width: 1024px');
  });

  it('cada sección se anima dentro de su propio gsap.context (limpieza acotada)', () => {
    document.body.innerHTML = `
      <section id="servicios"><ul data-highlights><li data-highlight></li></ul></section>
      <section id="como-funciona"><ol data-steps><li data-step></li></ol></section>
      <section id="equipo"><span data-decor data-parallax-speed="0.5"></span></section>`;
    stubRectTop(5000);
    const fake = createFakeGsap();
    registerAnimations(fake.gsap as unknown as GsapFull, {}, document);
    fake.mmCallbacks[0]?.fn();

    expect(fake.gsap.context).toHaveBeenCalled();
    expect(fake.calls.length).toBeGreaterThan(0);
  });

  it('devuelve una función que revierte todas las animaciones', () => {
    const fake = createFakeGsap();
    const cleanup = registerAnimations(fake.gsap as unknown as GsapFull, {}, document);
    cleanup();
    expect(fake.revert).toHaveBeenCalledOnce();
  });

  it('no hace nada si no hay secciones (páginas futuras sin estos bloques)', () => {
    document.body.innerHTML = '<main></main>';
    const fake = createFakeGsap();
    registerAnimations(fake.gsap as unknown as GsapFull, {}, document);
    expect(() => fake.mmCallbacks[0]?.fn()).not.toThrow();
    expect(fake.calls).toEqual([]);
  });

  it('la salida del hero no se monta hasta el primer scroll (cero cambios durante la carga)', () => {
    document.body.innerHTML = `
      <div data-hero-zoom>
        <section id="inicio"><div data-hero-text></div><div data-hero-frame></div></section>
        <div data-hero-spacer></div>
      </div>`;
    const fake = createFakeGsap();
    const cleanup = registerAnimations(fake.gsap as unknown as GsapFull, {}, document);
    fake.mmCallbacks.find((c) => c.conditions === MEDIA.motionOK)?.fn();
    const heroCalls = () => fake.calls.filter((c) => c.targets[0]?.closest('#inicio'));
    expect(heroCalls()).toEqual([]);

    window.dispatchEvent(new Event('scroll'));
    expect(heroCalls().length).toBeGreaterThan(0);
    cleanup();
  });
});
