/**
 * Fuente única de la coreografía (ver CLAUDE.md §9). Estilo "landing cuidada" (Awwwards /
 * Lapa Ninja): solo transform + opacity, eases suaves (power2.out / power3.out), sin rebotes,
 * ninguna animación de más de 0,7 s y entradas con `once: true`. Un test lo verifica.
 * `clearProps` limpia los estilos inline al terminar: el DOM queda como el HTML estático.
 */
export const MEDIA = {
  motionOK: '(prefers-reduced-motion: no-preference)',
  reduce: '(prefers-reduced-motion: reduce)',
  /** Efectos que solo tienen sentido con el layout de escritorio (4 columnas). */
  motionOKDesktop: '(prefers-reduced-motion: no-preference) and (min-width: 1024px)',
  /** Complementaria de la anterior (móvil y tableta). */
  motionOKMobile: '(prefers-reduced-motion: no-preference) and (max-width: 1023.98px)',
  /** Efectos que siguen al cursor: solo con ratón o trackpad (no en táctil). */
  motionOKPointer: '(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)',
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
    ease: 'power3.out',
    stagger: 0.08,
    clearProps: CLEAR,
  },
  /** Aparición con escala (iconos y números de los pasos). Sin rebote. */
  pop: {
    scale: 0.94,
    opacity: 0,
    duration: 0.5,
    ease: 'power3.out',
    stagger: 0.1,
    clearProps: CLEAR,
  },
  /** Texto secundario (pasos, bio del equipo). */
  text: { y: 12, opacity: 0, duration: 0.45, ease: 'power2.out', stagger: 0.06, clearProps: CLEAR },
  /** "Dibujo" de la línea de cada paso con scaleX (transform, no width). */
  line: {
    scaleX: 0,
    duration: 0.6,
    ease: 'power2.out',
    stagger: 0.1,
    transformOrigin: 'center',
    clearProps: 'transform',
  },
  /** Titulares: cada palabra sube desde una máscara (overflow hidden). */
  words: {
    yPercent: 110,
    duration: 0.6,
    ease: 'power3.out',
    stagger: 0.04,
    clearProps: 'transform',
  },
  /** Zoom-out de la foto dentro de su tarjeta. */
  mediaZoom: {
    scale: 1.08,
    duration: 0.7,
    ease: 'power2.out',
    stagger: 0.08,
    clearProps: 'transform',
  },
  /** Marco de la foto del equipo: sube con fundido. */
  frame: { y: 32, opacity: 0, duration: 0.7, ease: 'power3.out', clearProps: CLEAR },
  /** Foto del equipo dentro de su marco: de 1,06 a 1. */
  photo: { scale: 1.06, duration: 0.7, ease: 'power3.out', clearProps: 'transform' },
  /** Iconos de check de las credenciales. */
  check: {
    scale: 0.9,
    opacity: 0,
    duration: 0.4,
    ease: 'power3.out',
    stagger: 0.06,
    clearProps: CLEAR,
  },
  /** Estrellas de los testimonios. */
  stars: {
    scale: 0.8,
    opacity: 0,
    duration: 0.3,
    ease: 'power2.out',
    stagger: 0.04,
    clearProps: CLEAR,
  },
  /** Beneficios del formulario: entran desde la izquierda. */
  benefits: {
    x: -8,
    opacity: 0,
    duration: 0.45,
    ease: 'power2.out',
    stagger: 0.06,
    clearProps: CLEAR,
  },
  /** Columnas del footer. */
  footer: {
    y: 24,
    opacity: 0,
    duration: 0.5,
    ease: 'power2.out',
    stagger: 0.08,
    clearProps: CLEAR,
  },
  /** Seguimiento del cursor de la decoración del hero (quickTo). */
  pointer: { max: 6, duration: 0.6, ease: 'power3.out' },
  /** Salida del hero al hacer scroll (solo tras el primer scroll del usuario). Sutil. */
  hero: { scrub: 0.5, imageScale: 1.06, textY: -40, textOpacity: 0.6, decorAmplitude: 100 },
  /**
   * Transición del hero a Servicios (escritorio). El hero queda fijo (sticky, con un separador de
   * `pinViewport` × 100vh en Hero.astro). El texto se desvanece; el perro se acerca solo un poco
   * (`frameScale`, sin perder calidad). Una patita coral vectorial crece desde `pawFrom` hasta su
   * tamaño real y, al final, una capa coral (el fondo de Servicios) completa la pantalla. A partir
   * de `coralAt` el nav ya va en coral. Posiciones y duraciones, en fracciones del recorrido.
   */
  heroZoom: {
    scrub: 0.5,
    pinViewport: 0.9,
    textY: -40,
    fadeEnd: 0.3,
    frameScale: 1.12,
    pawStart: 0.25,
    pawFrom: 0.04,
    pawFade: 0.06,
    coverStart: 0.8,
    coralAt: 0.92,
  },
  /** Marquee (opción A): desplazamiento ligado al scroll, sin bucle autónomo. */
  marquee: { xPercent: -25, scrub: 0.5 },
  /**
   * Manifiesto cinético: cada palabra gigante cruza en sentido alterno (±xPercent) mientras la
   * sección atraviesa la pantalla. Simétrico: en el centro coincide con el HTML estático.
   */
  manifesto: { xPercent: 14, scrub: 0.5 },
  /** Parallax de la decoración del equipo. */
  parallax: { scrub: 0.5, amplitude: 80 },
} as const;
