import { MEDIA } from './config';
import { animateHighlights, animateReveals, animateSteps, animateTeamParallax } from './sections';
import type { GsapFull, GsapLike } from './types';

type SectionAnimation = (gsap: GsapLike, section: HTMLElement) => void;

const SECTIONS: [selector: string, animate: SectionAnimation][] = [
  ['#servicios', animateHighlights],
  ['#como-funciona', animateSteps],
  ['#equipo', animateTeamParallax],
];

/**
 * Monta todas las animaciones bajo `gsap.matchMedia()`: solo se ejecutan con
 * `prefers-reduced-motion: no-preference` y se revierten solas si la preferencia cambia.
 * Cada sección vive en su propio `gsap.context()`, acotado a su elemento.
 * Devuelve la función de limpieza (revierte tweens y ScrollTriggers).
 */
export function registerAnimations(
  gsap: GsapFull,
  ScrollTrigger: object,
  root: Document = document,
): () => void {
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();

  mm.add(MEDIA.motionOK, () => {
    for (const [selector, animate] of SECTIONS) {
      const section = root.querySelector<HTMLElement>(selector);
      if (section) gsap.context(() => animate(gsap, section), section);
    }
    gsap.context(() => animateReveals(gsap, root), root);
  });

  return () => mm.revert();
}
