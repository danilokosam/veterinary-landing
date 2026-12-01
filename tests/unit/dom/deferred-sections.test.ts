// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  RENDERED_CLASS,
  idleAfterLoad,
  initDeferredSections,
  renderAllSections,
  renderSectionsProgressively,
} from '@/lib/dom/deferred-sections';
import { runInChunks } from '@/lib/animations/scheduler';

const FIXTURE = `
  <a href="#equipo" id="link">Equipo</a>
  <a href="https://example.com" id="external">Fuera</a>
  <section class="section-deferred" id="servicios"></section>
  <section class="section-deferred" id="equipo"></section>
  <section class="section-deferred" id="cita"></section>`;

const rendered = () =>
  [...document.querySelectorAll('.section-deferred')].map((s) =>
    s.classList.contains(RENDERED_CLASS),
  );

describe('secciones diferidas (content-visibility)', () => {
  beforeEach(() => {
    document.body.innerHTML = FIXTURE;
    delete document.documentElement.dataset['sections'];
    window.location.hash = ''; // un clic en un ancla de otro test la deja en la URL
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('renderAllSections las renderiza todas a la vez y marca <html data-sections="rendered">', () => {
    renderAllSections(document);
    expect(rendered()).toEqual([true, true, true]);
    expect(document.documentElement.dataset['sections']).toBe('rendered');
  });

  it('renderSectionsProgressively renderiza una sección por tarea y avisa al final', () => {
    const done = vi.fn();
    renderSectionsProgressively(document, runInChunks, done);
    vi.advanceTimersToNextTimer();
    expect(rendered()).toEqual([true, false, false]);
    vi.runAllTimers();
    expect(rendered()).toEqual([true, true, true]);
    expect(done).toHaveBeenCalledOnce();
    expect(document.documentElement.dataset['sections']).toBe('rendered');
  });

  it('un clic en un enlace interno renderiza todo antes de navegar (salto correcto)', () => {
    initDeferredSections(document, window, { idle: () => {} });
    expect(rendered()).toEqual([false, false, false]);
    document.getElementById('link')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(rendered()).toEqual([true, true, true]);
  });

  it('un clic en un enlace externo no cambia nada', () => {
    initDeferredSections(document, window, { idle: () => {} });
    document.getElementById('external')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(rendered()).toEqual([false, false, false]);
  });

  it('si la URL trae un #ancla, renderiza todo y lleva al destino al instante', () => {
    const target = document.getElementById('cita') as HTMLElement;
    const scroll = vi.fn();
    target.scrollIntoView = scroll;
    window.location.hash = '#cita';
    initDeferredSections(document, window, { idle: () => {} });
    expect(rendered()).toEqual([true, true, true]);
    expect(scroll).toHaveBeenCalledWith({ behavior: 'instant', block: 'start' });
    window.location.hash = '';
  });

  it('sin ancla ni clics, renderiza progresivamente en tiempo ocioso', () => {
    let idleCallback: (() => void) | undefined;
    initDeferredSections(document, window, { idle: (cb) => (idleCallback = cb) });
    expect(rendered()).toEqual([false, false, false]);
    idleCallback?.();
    vi.runAllTimers();
    expect(rendered()).toEqual([true, true, true]);
  });

  it('notifica con el evento "sections:rendered" una sola vez', () => {
    const listener = vi.fn();
    document.addEventListener('sections:rendered', listener);
    renderAllSections(document);
    renderAllSections(document);
    expect(listener).toHaveBeenCalledOnce();
  });
});

describe('idleAfterLoad', () => {
  const fakeWindow = (readyState: string, withIdle: boolean) => {
    const listeners: Record<string, () => void> = {};
    const win = {
      document: { readyState },
      addEventListener: vi.fn((type: string, cb: () => void) => (listeners[type] = cb)),
      setTimeout: vi.fn((cb: () => void) => cb()),
      ...(withIdle ? { requestIdleCallback: vi.fn((cb: () => void) => cb()) } : {}),
    };
    return { win: win as unknown as Window, listeners, raw: win };
  };

  it('con la página ya cargada usa requestIdleCallback', () => {
    const { win, raw } = fakeWindow('complete', true);
    const callback = vi.fn();
    idleAfterLoad(win)(callback);
    expect(raw.requestIdleCallback).toHaveBeenCalled();
    expect(callback).toHaveBeenCalledOnce();
  });

  it('si la página aún carga, espera al evento load', () => {
    const { win, listeners } = fakeWindow('loading', true);
    const callback = vi.fn();
    idleAfterLoad(win)(callback);
    expect(callback).not.toHaveBeenCalled();
    listeners['load']?.();
    expect(callback).toHaveBeenCalledOnce();
  });

  it('sin requestIdleCallback (Safari) recurre a setTimeout', () => {
    const { win, raw } = fakeWindow('complete', false);
    const callback = vi.fn();
    idleAfterLoad(win)(callback);
    expect(raw.setTimeout).toHaveBeenCalled();
    expect(callback).toHaveBeenCalledOnce();
  });
});
