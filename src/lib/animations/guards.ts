/** Propiedades que GSAP puede animar sin provocar layout ni paint: transform y opacity. */
const ANIMATABLE = new Set([
  'x',
  'y',
  'xPercent',
  'yPercent',
  'scale',
  'scaleX',
  'scaleY',
  'rotation',
  'opacity',
]);

/** Claves de configuración del tween (no animan estilos). */
const CONFIG = new Set([
  'duration',
  'delay',
  'ease',
  'stagger',
  'scrollTrigger',
  'clearProps',
  'transformOrigin',
  'immediateRender',
  'overwrite',
  'repeat',
  'yoyo',
  'paused',
  'force3D',
  'onStart',
  'onComplete',
]);

/**
 * Lanza si un objeto de vars de GSAP intenta animar algo que no sea transform u opacity
 * (width, top, margin, filter, autoAlpha…). Lo usan los tests sobre toda la coreografía.
 */
export function assertGpuSafe(vars: Record<string, unknown>): void {
  const forbidden = Object.keys(vars).filter((key) => !ANIMATABLE.has(key) && !CONFIG.has(key));
  if (forbidden.length) {
    throw new Error(`Animación no permitida (solo transform/opacity): ${forbidden.join(', ')}`);
  }
}
