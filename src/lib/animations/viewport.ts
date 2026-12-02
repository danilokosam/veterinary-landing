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

/** Amplitud del desorden de las letras: desplazamiento (px) y giro (grados) máximos. */
export interface ScatterAmplitude {
  x: number;
  y: number;
  rotation: number;
}

/** Pseudoaleatorio determinista en [-1, 1]: mismo índice → mismo valor (build y tests estables). */
const noise = (n: number) => {
  const v = Math.sin(n * 12.9898) * 43758.5453;
  return (v - Math.floor(v)) * 2 - 1;
};

/** Posición "desordenada" de la letra `index` (las letras se juntan desde aquí con el scroll). */
export function scatterOffset(
  index: number,
  { x, y, rotation }: ScatterAmplitude,
): { x: number; y: number; rotation: number } {
  const round = (v: number) => Math.round(v * 10) / 10;
  return {
    x: round(noise(index + 1) * x),
    y: round(noise(index + 101) * y),
    rotation: round(noise(index + 201) * rotation),
  };
}

/** Qué elemento de `count` toca a esta altura del recorrido (tramos iguales, 0…count-1). */
export function progressToIndex(progress: number, count: number): number {
  if (count <= 0) return 0;
  return Math.min(count - 1, Math.max(0, Math.floor(progress * count)));
}
