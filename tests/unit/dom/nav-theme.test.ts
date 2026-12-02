// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_NAV_THEME, isNavTheme, probeRootMargin, watchNavTheme } from '@/lib/dom/nav-theme';

const FIXTURE = `
  <header id="nav" data-nav-theme="dark"></header>
  <section id="inicio" data-nav-theme="dark"></section>
  <section id="servicios" data-nav-theme="coral"></section>
  <section id="cita" data-nav-theme="light"></section>
  <section id="sin-tema"></section>`;

/** IntersectionObserver falso: guarda las instancias para disparar entradas a mano. */
class FakeObserver {
  static instances: FakeObserver[] = [];
  observed: Element[] = [];
  disconnected = false;
  constructor(
    readonly callback: (entries: Partial<IntersectionObserverEntry>[]) => void,
    readonly options: IntersectionObserverInit = {},
  ) {
    FakeObserver.instances.push(this);
  }
  observe(el: Element) {
    this.observed.push(el);
  }
  disconnect() {
    this.disconnected = true;
  }
  fire(id: string, isIntersecting = true) {
    this.callback([{ target: document.getElementById(id) as Element, isIntersecting }]);
  }
}

const nav = () => document.getElementById('nav') as HTMLElement;
const latest = () => FakeObserver.instances.at(-1) as FakeObserver;

let stops: Array<() => void> = [];
/** Arranca el watcher y lo registra para detenerlo al final de cada test. */
const watch = () => {
  const stop = watchNavTheme(document, window, nav());
  stops.push(stop);
  return stop;
};

describe('tema del nav según la sección de debajo', () => {
  beforeEach(() => {
    document.body.innerHTML = FIXTURE;
    FakeObserver.instances = [];
    vi.stubGlobal('IntersectionObserver', FakeObserver);
    Object.defineProperty(nav(), 'offsetHeight', { configurable: true, value: 80 });
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 800 });
  });
  afterEach(() => {
    for (const stop of stops) stop();
    stops = [];
    vi.unstubAllGlobals();
  });

  it('isNavTheme solo admite los temas conocidos', () => {
    expect(['dark', 'coral', 'light'].every(isNavTheme)).toBe(true);
    expect(isNavTheme('rojo')).toBe(false);
    expect(isNavTheme(undefined)).toBe(false);
    expect(DEFAULT_NAV_THEME).toBe('dark');
  });

  it('probeRootMargin reduce el viewport a una línea de 1 px a la altura indicada', () => {
    expect(probeRootMargin(40, 800)).toBe('-40px 0px -759px 0px');
    expect(probeRootMargin(40.4, 900.2)).toBe('-40px 0px -859px 0px');
    expect(probeRootMargin(50, 30)).toBe('-50px 0px -0px 0px'); // nunca márgenes positivos
  });

  it('observa solo las secciones con data-nav-theme, con la línea en el centro del nav', () => {
    watch();
    expect(latest().observed.map((el) => el.id)).toEqual(['inicio', 'servicios', 'cita']);
    expect(latest().options.rootMargin).toBe('-40px 0px -759px 0px');
  });

  it('adopta el tema de la sección que cruza la línea y lo mantiene al salir', () => {
    watch();
    latest().fire('servicios');
    expect(nav().dataset['navTheme']).toBe('coral');
    latest().fire('servicios', false); // sale, pero aún no entra la siguiente
    expect(nav().dataset['navTheme']).toBe('coral');
    latest().fire('cita');
    expect(nav().dataset['navTheme']).toBe('light');
  });

  it('ignora valores de tema desconocidos', () => {
    document.getElementById('cita')?.setAttribute('data-nav-theme', 'rojo');
    watch();
    latest().fire('cita');
    expect(nav().dataset['navTheme']).toBe('dark');
  });

  it('al cambiar el tamaño de la ventana recalcula la línea', () => {
    watch();
    const first = latest();
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 600 });
    window.dispatchEvent(new Event('resize'));
    expect(first.disconnected).toBe(true);
    expect(latest().options.rootMargin).toBe('-40px 0px -559px 0px');
  });

  it('la función devuelta deja de observar y de escuchar resize', () => {
    const stop = watch();
    stop();
    expect(latest().disconnected).toBe(true);
    const count = FakeObserver.instances.length;
    window.dispatchEvent(new Event('resize'));
    expect(FakeObserver.instances).toHaveLength(count);
  });

  it('sin IntersectionObserver no hace nada y conserva el tema del HTML', () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    expect(() => watch()()).not.toThrow();
    expect(nav().dataset['navTheme']).toBe('dark');
  });
});
