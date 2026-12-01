/**
 * Fuente única de la coreografía (ver CLAUDE.md §9). Solo transform + opacity.
 * `clearProps` limpia los estilos inline al terminar: el DOM queda como el HTML estático.
 */
export const MEDIA = {
  motionOK: '(prefers-reduced-motion: no-preference)',
  reduce: '(prefers-reduced-motion: reduce)',
  /** Efectos que solo tienen sentido con el layout de escritorio (4 columnas). */
  motionOKDesktop: '(prefers-reduced-motion: no-preference) and (min-width: 1024px)',
} as const;

const CLEAR = 'transform,opacity';

export const MOTION = {
  /** Punto de disparo de las entradas: cuando el bloque asoma un 15 % en pantalla. */
  start: 'top 85%',
  /** Entrada vertical sutil (franja de destacados y bloques [data-reveal]). */
  reveal: {
    y: 24,
    opacity: 0,
    duration: 0.6,
    ease: 'power2.out',
    stagger: 0.08,
    clearProps: CLEAR,
  },
  /** Aparición con escala (iconos y números de los pasos). */
  pop: {
    scale: 0.94,
    opacity: 0,
    duration: 0.5,
    ease: 'back.out(1.7)',
    stagger: 0.12,
    clearProps: CLEAR,
  },
  /** Texto secundario tras los iconos. */
  text: { y: 16, opacity: 0, duration: 0.5, ease: 'power2.out', stagger: 0.06, clearProps: CLEAR },
  /** "Dibujo" de la línea de cada paso con scaleX (transform, no width). */
  line: {
    scaleX: 0,
    duration: 0.6,
    ease: 'power2.inOut',
    stagger: 0.12,
    transformOrigin: 'center',
    clearProps: 'transform',
  },
  /** Titulares: cada palabra sube desde una máscara (overflow hidden). */
  words: {
    yPercent: 110,
    duration: 0.8,
    ease: 'power3.out',
    stagger: 0.05,
    clearProps: 'transform',
  },
  /** Zoom-out de la foto dentro de su tarjeta. */
  mediaZoom: {
    scale: 1.15,
    duration: 1.2,
    ease: 'power2.out',
    stagger: 0.08,
    clearProps: 'transform',
  },
  /** Salida del hero al hacer scroll (solo tras el primer scroll del usuario). */
  hero: { scrub: 0.5, imageScale: 1.12, textY: -80, textOpacity: 0.25, decorAmplitude: 160 },
  /** Banda marquee: segundos por vuelta a velocidad base. */
  marquee: { duration: 28 },
  /** Parallax de la decoración del equipo. */
  parallax: { scrub: 0.5, amplitude: 120 },
} as const;
