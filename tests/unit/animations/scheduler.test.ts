// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { registerAnimations } from '@/lib/animations/register';
import { runInChunks, runNow } from '@/lib/animations/scheduler';
import type { GsapFull } from '@/lib/animations/types';
import { createFakeGsap, stubRectTop } from './fake-gsap';

describe('planificadores', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('runNow ejecuta todo de forma síncrona y avisa al terminar', () => {
    const order: number[] = [];
    const done = vi.fn();
    runNow([() => order.push(1), () => order.push(2)], done);
    expect(order).toEqual([1, 2]);
    expect(done).toHaveBeenCalledOnce();
  });

  it('runInChunks ejecuta un trabajo por tarea, cediendo el hilo principal entre ellos', () => {
    const order: number[] = [];
    const done = vi.fn();
    runInChunks([() => order.push(1), () => order.push(2), () => order.push(3)], done);
    expect(order).toEqual([]);
    vi.advanceTimersToNextTimer();
    expect(order).toEqual([1]);
    vi.advanceTimersToNextTimer();
    expect(order).toEqual([1, 2]);
    vi.runAllTimers();
    expect(order).toEqual([1, 2, 3]);
    expect(done).toHaveBeenCalledOnce();
  });

  it('runInChunks se puede cancelar a mitad', () => {
    const order: number[] = [];
    const done = vi.fn();
    const cancel = runInChunks([() => order.push(1), () => order.push(2)], done);
    vi.advanceTimersToNextTimer();
    cancel();
    vi.runAllTimers();
    expect(order).toEqual([1]);
    expect(done).not.toHaveBeenCalled();
  });

  it('registerAnimations reparte las secciones en trabajos y avisa con onReady', () => {
    document.body.innerHTML = `
      <section id="servicios"><ul data-highlights><li data-highlight></li></ul></section>
      <section id="equipo"><span data-decor data-parallax-speed="0.5"></span></section>`;
    stubRectTop(5000);
    const fake = createFakeGsap();
    const onReady = vi.fn();
    registerAnimations(fake.gsap as unknown as GsapFull, {}, document, {
      schedule: runInChunks,
      onReady,
    });
    fake.mmCallbacks[0]?.fn();
    expect(fake.calls).toEqual([]); // nada en la tarea actual
    vi.runAllTimers();
    expect(fake.calls.length).toBeGreaterThan(0);
    expect(onReady).toHaveBeenCalledOnce();
  });
});
