import { MEDIA } from './config';
import {
  animateHeadings,
  animateHeroScroll,
  animateHighlights,
  animateMarquee,
  animateReveals,
  animateScrollProgress,
  animateSteps,
  animateStepsProgress,
  animateTeamParallax,
} from './sections';
import type { GsapFull, GsapLike } from './types';

type SectionAnimation = (gsap: GsapLike, section: HTMLElement) => void;

const SECTIONS: [selector: string, animate: SectionAnimation][] = [
  ['#servicios', animateHighlights],
  ['#como-funciona', animateSteps],
  ['#equipo', animateTeamParallax],
  ['[data-scroll-progress]', animateScrollProgress],
  ['[data-marquee]', animateMarquee],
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
    gsap.context(() => {
      animateReveals(gsap, root);
      animateHeadings(gsap, root);
    }, root);

    // La salida del hero se monta tras el primer scroll: cero estilos en el hero durante la carga.
    const hero = root.querySelector<HTMLElement>('#inicio');
    let heroContext: { revert(): void } | undefined;
    const startHero = () => {
      if (hero && !heroContext)
        heroContext = gsap.context(() => animateHeroScroll(gsap, hero), hero);
    };
    if (hero) {
      if (window.scrollY > 0) startHero();
      else window.addEventListener('scroll', startHero, { once: true, passive: true });
    }
    return () => {
      window.removeEventListener('scroll', startHero);
      heroContext?.revert();
    };
  });

  mm.add(MEDIA.motionOKDesktop, () => {
    const steps = root.querySelector<HTMLElement>('#como-funciona');
    if (steps) gsap.context(() => animateStepsProgress(gsap, steps), steps);
  });

  return () => mm.revert();
}
