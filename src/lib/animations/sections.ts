import { MOTION } from './config';
import type { GsapLike } from './types';
import { isBelowFold, parallaxRange } from './viewport';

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
