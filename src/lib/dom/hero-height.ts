/**
 * Publica la altura del hero en `--hero-h` (px). La usa su `top` sticky,
 * `min(0px, 100svh - var(--hero-h))`: un hero más alto que la pantalla (móvil) se fija por
 * abajo, con su final a la vista, mientras dura la transición a Servicios. Sin la variable
 * (sin JS) ese `top` no es válido y el hero no se fija. Solo pinta: no mueve el layout (sin CLS).
 */
export function trackHeight(el: HTMLElement, win: Window): () => void {
  const publish = () => el.style.setProperty('--hero-h', `${el.offsetHeight}px`);
  publish();
  const Observer = (win as Window & { ResizeObserver?: typeof ResizeObserver }).ResizeObserver;
  if (typeof Observer !== 'function') return () => {};
  const observer = new Observer(publish);
  observer.observe(el);
  return () => observer.disconnect();
}
