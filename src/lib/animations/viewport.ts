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
