import { MOTION } from './config';
import type { GsapLike } from './types';
import { isBelowFold, parallaxRange, velocityToTimeScale } from './viewport';

const once = (trigger: Element) => ({ trigger, start: MOTION.start, once: true });

const all = (root: ParentNode, selector: string) => [
  ...root.querySelectorAll<HTMLElement>(selector),
];

/** 1. Franja de destacados: aparición escalonada (y: 24 → 0, stagger 0.08), una sola vez. */
export function animateHighlights(gsap: GsapLike, section: HTMLElement): void {
  const items = all(section, '[data-highlight]');
  if (!items.length || !isBelowFold(section)) return;
  const list = section.querySelector('[data-highlights]') ?? section;
  gsap.from(items, { ...MOTION.reveal, scrollTrigger: once(list) });

  // La foto de cada tarjeta hace zoom-out dentro de su marco (overflow hidden).
  const media = all(section, '[data-highlight-media]');
  if (media.length) gsap.from(media, { ...MOTION.mediaZoom, scrollTrigger: once(list) });
}

/** 2. Pasos: iconos y números con escala 0.94 → 1 en secuencia, línea dibujada y texto. */
export function animateSteps(gsap: GsapLike, section: HTMLElement): void {
  const list = section.querySelector('[data-steps]');
  if (!list || !isBelowFold(section)) return;

  const icons = all(section, '[data-step-icon]');
  const lines = all(section, '[data-step-line]');
  const numbers = all(section, '[data-step-number]');
  const texts = all(section, '[data-step] h3, [data-step] p');
  if (!icons.length && !numbers.length) return;

  const tl = gsap.timeline({ scrollTrigger: once(list) });
  if (icons.length) tl.from(icons, MOTION.pop);
  if (lines.length) tl.from(lines, MOTION.line, '<0.15');
  if (numbers.length) tl.from(numbers, MOTION.pop, '<0.1');
  if (texts.length) tl.from(texts, MOTION.text, '<0.1');
}

/** 3. Equipo: parallax suave (scrub 0.5) SOLO en la decoración; la foto no se toca. */
export function animateTeamParallax(gsap: GsapLike, section: HTMLElement): void {
  for (const el of all(section, '[data-decor]')) {
    const speed = Number(el.dataset['parallaxSpeed'] ?? 0);
    if (!speed) continue;
    const { from, to } = parallaxRange(speed, MOTION.parallax.amplitude);
    gsap.fromTo(
      el,
      { y: from },
      {
        y: to,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top bottom',
          end: 'bottom top',
          scrub: MOTION.parallax.scrub,
        },
      },
    );
  }
}

/** 4. Bloques [data-reveal] (testimonios, formulario…): entrada suave, sin bloquear la interacción. */
export function animateReveals(gsap: GsapLike, root: ParentNode): void {
  const { stagger: _unused, ...reveal } = MOTION.reveal;
  for (const el of all(root, '[data-reveal]')) {
    if (!isBelowFold(el)) continue;
    gsap.from(el, { ...reveal, scrollTrigger: once(el) });
  }
}

/* ───────────── Efectos de scroll continuos ("scrub") ───────────── */

const scrubbed = (trigger: Element, start: string, end: string, scrub: number | true) => ({
  trigger,
  start,
  end,
  scrub,
});

/** Barra de progreso de lectura: scaleX 0 → 1 a lo largo de todo el documento. */
export function animateScrollProgress(gsap: GsapLike, bar: HTMLElement): void {
  gsap.fromTo(
    bar,
    { scaleX: 0 },
    {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: scrubbed(document.documentElement, 'top top', 'bottom bottom', true),
    },
  );
}

/**
 * Salida cinematográfica del hero. Usa `to` (parte del estado natural) y `register` solo la
 * monta tras el primer scroll: durante la carga el hero no recibe ni un estilo (LCP intacto).
 */
export function animateHeroScroll(gsap: GsapLike, hero: HTMLElement): void {
  const { scrub, imageScale, textY, textOpacity, decorAmplitude } = MOTION.hero;
  const st = () => scrubbed(hero, 'top top', 'bottom top', scrub);

  const text = hero.querySelector('[data-hero-text]');
  if (text) gsap.to(text, { y: textY, opacity: textOpacity, ease: 'none', scrollTrigger: st() });

  const image = hero.querySelector('[data-hero-image]');
  if (image) gsap.to(image, { scale: imageScale, ease: 'none', scrollTrigger: st() });

  for (const el of all(hero, '[data-decor]')) {
    const speed = Number(el.dataset['parallaxSpeed'] ?? 0);
    if (speed) gsap.to(el, { y: -speed * decorAmplitude, ease: 'none', scrollTrigger: st() });
  }
}

/** Titulares [data-split]: cada [data-word] sube desde su máscara, una vez, bajo el fold. */
export function animateHeadings(gsap: GsapLike, root: ParentNode): void {
  for (const heading of all(root, '[data-split]')) {
    const words = all(heading, '[data-word]');
    if (!words.length || !isBelowFold(heading)) continue;
    gsap.from(words, { ...MOTION.words, scrollTrigger: once(heading) });
  }
}

/** Pasos (escritorio): línea de progreso que recorre las 4 columnas al ritmo del scroll. */
export function animateStepsProgress(gsap: GsapLike, section: HTMLElement): void {
  const bar = section.querySelector('[data-steps-progress]');
  const list = section.querySelector('[data-steps]') ?? section;
  if (!bar) return;
  gsap.fromTo(
    bar,
    { scaleX: 0 },
    {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: scrubbed(list, 'top 75%', 'bottom 55%', MOTION.parallax.scrub),
    },
  );
}

/**
 * Banda marquee: bucle infinito en xPercent (la pista contiene el contenido duplicado) que se
 * pausa fuera de pantalla y acelera con la velocidad del scroll.
 */
export function animateMarquee(gsap: GsapLike, band: HTMLElement): void {
  const track = band.querySelector('[data-marquee-track]');
  if (!track) return;
  const loop = gsap.to(track, {
    xPercent: -50,
    repeat: -1,
    ease: 'none',
    duration: MOTION.marquee.duration,
    scrollTrigger: {
      trigger: band,
      start: 'top bottom',
      end: 'bottom top',
      toggleActions: 'play pause resume pause',
      onUpdate: (self: { getVelocity(): number }) => {
        gsap.to(loop as object, {
          timeScale: velocityToTimeScale(self.getVelocity()),
          duration: 0.2,
          overwrite: true,
          onComplete: () => void gsap.to(loop as object, { timeScale: 1, duration: 0.8 }),
        });
      },
    },
  });
}
