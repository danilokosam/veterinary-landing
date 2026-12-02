// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { startClinicClock } from '@/lib/dom/clinic-clock';

describe('startClinicClock', () => {
  let el: HTMLTimeElement;
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-02T15:28:45Z'));
    document.body.innerHTML = '<time data-clinic-clock data-tz="Europe/Madrid">--:--</time>';
    el = document.querySelector('time') as HTMLTimeElement;
  });
  afterEach(() => vi.useRealTimers());

  it('pinta la hora de la clínica al instante, con datetime legible por máquinas', () => {
    startClinicClock(el, window);
    expect(el.textContent).toBe('16:28');
    expect(el.dateTime).toBe('2026-12-02T15:28:45.000Z');
  });

  it('se actualiza justo al cambiar de minuto, y después cada minuto', () => {
    startClinicClock(el, window);
    vi.advanceTimersByTime(15_000);
    expect(el.textContent).toBe('16:29');
    vi.advanceTimersByTime(60_000);
    expect(el.textContent).toBe('16:30');
  });

  it('la función devuelta detiene el reloj', () => {
    const stop = startClinicClock(el, window);
    stop();
    vi.advanceTimersByTime(120_000);
    expect(el.textContent).toBe('16:28');
  });

  it('sin zona horaria válida deja el texto estático y no lanza', () => {
    el.dataset['tz'] = 'Madrid/Centro';
    expect(() => startClinicClock(el, window)).not.toThrow();
    expect(el.textContent).toBe('--:--');
  });
});
