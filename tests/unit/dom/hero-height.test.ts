// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { trackHeight } from '@/lib/dom/hero-height';

/** ResizeObserver falso: guarda el callback para simular cambios de tamaño. */
class FakeResizeObserver {
  static last: FakeResizeObserver | undefined;
  disconnected = false;
  constructor(readonly callback: () => void) {
    FakeResizeObserver.last = this;
  }
  observe() {}
  disconnect() {
    this.disconnected = true;
  }
}

const heroOf = (height: number) => {
  document.body.innerHTML = '<section id="inicio"></section>';
  const el = document.getElementById('inicio') as HTMLElement;
  Object.defineProperty(el, 'offsetHeight', { configurable: true, value: height });
  return el;
};

describe('trackHeight (--hero-h para el sticky anclado abajo)', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('publica la altura del hero en una variable CSS, en px', () => {
    vi.stubGlobal('ResizeObserver', FakeResizeObserver);
    const hero = heroOf(1640);
    trackHeight(hero, window);
    expect(hero.style.getPropertyValue('--hero-h')).toBe('1640px');
  });

  it('la actualiza cuando el hero cambia de tamaño (rotación, fuentes…)', () => {
    vi.stubGlobal('ResizeObserver', FakeResizeObserver);
    const hero = heroOf(1640);
    trackHeight(hero, window);
    Object.defineProperty(hero, 'offsetHeight', { configurable: true, value: 1200 });
    FakeResizeObserver.last?.callback();
    expect(hero.style.getPropertyValue('--hero-h')).toBe('1200px');
  });

  it('la función devuelta deja de observar', () => {
    vi.stubGlobal('ResizeObserver', FakeResizeObserver);
    const stop = trackHeight(heroOf(900), window);
    stop();
    expect(FakeResizeObserver.last?.disconnected).toBe(true);
  });

  it('sin ResizeObserver mide una vez y no lanza', () => {
    vi.stubGlobal('ResizeObserver', undefined);
    const hero = heroOf(900);
    expect(() => trackHeight(hero, window)()).not.toThrow();
    expect(hero.style.getPropertyValue('--hero-h')).toBe('900px');
  });
});
