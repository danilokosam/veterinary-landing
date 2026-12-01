import { runInChunks, type Scheduler } from '@/lib/animations/scheduler';

/**
 * Renderizado progresivo de las secciones bajo el fold (CLAUDE.md §10).
 *
 * 1. Carga: las `.section-deferred` usan `content-visibility: auto`. El primer layout solo
 *    procesa lo visible y el LCP se pinta antes.
 * 2. Tiempo ocioso tras `load`: se renderizan de verdad una por tarea (sin tareas largas), para
 *    que la página tenga su altura real antes de que GSAP mida posiciones.
 * 3. Clic en un enlace interno o URL con #ancla: se renderiza todo AL INSTANTE, así el
 *    navegador calcula el destino con alturas reales y el salto es exacto.
 *
 * Al terminar marca `<html data-sections="rendered">` y emite `sections:rendered`.
 */
export const RENDERED_CLASS = 'is-rendered';
export const SECTIONS_RENDERED_EVENT = 'sections:rendered';
const SELECTOR = '.section-deferred';

const sectionsOf = (doc: Document) => [...doc.querySelectorAll<HTMLElement>(SELECTOR)];

function markRendered(doc: Document): void {
  const html = doc.documentElement;
  if (html.dataset['sections'] === 'rendered') return;
  html.dataset['sections'] = 'rendered';
  doc.dispatchEvent(new Event(SECTIONS_RENDERED_EVENT));
}

export function renderAllSections(doc: Document): void {
  for (const section of sectionsOf(doc)) section.classList.add(RENDERED_CLASS);
  markRendered(doc);
}

export function renderSectionsProgressively(
  doc: Document,
  schedule: Scheduler = runInChunks,
  onDone?: () => void,
): () => void {
  const jobs = sectionsOf(doc).map((section) => () => section.classList.add(RENDERED_CLASS));
  return schedule(jobs, () => {
    markRendered(doc);
    onDone?.();
  });
}

type Idle = (callback: () => void) => void;

/** Ejecuta `callback` cuando el navegador quede ocioso después del evento `load`. */
export const idleAfterLoad =
  (win: Window): Idle =>
  (callback) => {
    const schedule = () => {
      if (typeof win.requestIdleCallback === 'function') {
        win.requestIdleCallback(callback, { timeout: 2000 });
      } else win.setTimeout(callback, 1000);
    };
    if (win.document.readyState === 'complete') schedule();
    else win.addEventListener('load', schedule, { once: true });
  };

export function initDeferredSections(
  doc: Document,
  win: Window,
  { idle = idleAfterLoad(win) }: { idle?: Idle } = {},
): void {
  let cancelProgressive = () => {};
  const renderNow = () => {
    cancelProgressive();
    renderAllSections(doc);
  };

  // Fase de captura: se renderiza antes de que el navegador calcule el destino del ancla.
  doc.addEventListener(
    'click',
    (event) => {
      const target = event.target as Element | null;
      if (target?.closest?.('a[href^="#"]')) renderNow();
    },
    { capture: true },
  );

  const hash = win.location.hash.slice(1);
  if (hash) {
    renderNow();
    doc.getElementById(decodeURIComponent(hash))?.scrollIntoView({
      behavior: 'instant',
      block: 'start',
    });
    return;
  }

  idle(() => {
    if (doc.documentElement.dataset['sections'] !== 'rendered') {
      cancelProgressive = renderSectionsProgressively(doc);
    }
  });
}
