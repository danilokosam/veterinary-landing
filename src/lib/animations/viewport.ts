/**
 * True si el elemento empieza por debajo del viewport. Solo esos elementos se ocultan para
 * animar su entrada: lo que el usuario ya ve (hero, o secciones si hizo scroll antes de que
 * cargara GSAP) nunca parpadea.
 */
export function isBelowFold(el: Element, viewportHeight: number = window.innerHeight): boolean {
  return el.getBoundingClientRect().top >= viewportHeight;
}

/** Desplazamiento vertical simétrico para el parallax, proporcional a la velocidad. */
export function parallaxRange(speed: number, amplitude: number): { from: number; to: number } {
  const half = (speed * amplitude) / 2;
  return { from: half, to: -half };
}

/**
 * Desplazamiento (±max px) de la decoración según la posición del cursor respecto al centro
 * del área: -max en la esquina superior izquierda y +max en la inferior derecha.
 */
export function pointerOffset(
  clientX: number,
  clientY: number,
  rect: Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>,
  max: number,
): { x: number; y: number } {
  const clamp = (n: number) => Math.max(-1, Math.min(1, n));
  const nx = clamp(((clientX - rect.left) / rect.width) * 2 - 1);
  const ny = clamp(((clientY - rect.top) / rect.height) * 2 - 1);
  return { x: nx * max + 0, y: ny * max + 0 };
}
