import { MEDIA } from './config';
import { runNow, type Scheduler } from './scheduler';
import {
  animateFooter,
  animateFormEntrance,
  animateHeadings,
  animateHeroPointer,
  animateHeroZoom,
  animateHighlights,
  animateManifesto,
  animateServiceParallax,
  animateTeamName,
  animateTeamReveal,
  animateTestimonialsScroll,
  animateReveals,
  animateScrollProgress,
  animateStars,
  animateSteps,
  animateStepsProgress,
  animateTeamEntrance,
  animateTeamParallax,
} from './sections';
import type { GsapFull, GsapLike } from './types';

type SectionAnimation = (gsap: GsapLike, section: HTMLElement) => void;

const SECTIONS: [selector: string, animate: SectionAnimation][] = [
  ['#servicios', animateHighlights],
  ['#servicios', animateServiceParallax],
  ['#como-funciona', animateSteps],
  ['#equipo', animateTeamParallax],
  ['#equipo', animateTeamEntrance],
  ['#equipo', animateTeamName],
  ['#equipo', animateTeamReveal],
  ['#opiniones', animateStars],
  ['#opiniones', animateTestimonialsScroll],
  ['#cita', animateFormEntrance],
  ['#contacto', animateFooter],
  ['[data-scroll-progress]', animateScrollProgress],
  ['[data-manifesto]', animateManifesto],
];

export interface RegisterOptions {
  /** Cómo repartir la inicialización. Por defecto, síncrona; el navegador usa `runInChunks`. */
  schedule?: Scheduler;
  /** Se llama cuando todas las secciones están montadas. */
  onReady?: () => void;
}

type Context = { revert(): void };

/** El hero (sticky) dentro del ancla #inicio; en páginas o tests sin envoltorio, #inicio. */
const heroOf = (root: Document) =>
  root.querySelector<HTMLElement>('[data-hero-sticky]') ??
  root.querySelector<HTMLElement>('#inicio');

/**
 * Monta la animación del hero en el primer scroll del usuario (o ya, si la página cargó con
 * scroll): durante la carga el hero no recibe ni un estilo (LCP intacto). Devuelve la limpieza.
 */
function onFirstScroll(gsap: GsapFull, hero: HTMLElement, animate: SectionAnimation): () => void {
  let context: Context | undefined;
  const start = () => {
    context ??= gsap.context(() => animate(gsap, hero), hero);
  };
  if (window.scrollY > 0) start();
  else window.addEventListener('scroll', start, { once: true, passive: true });
  return () => {
    window.removeEventListener('scroll', start);
    context?.revert();
  };
}

/**
 * Monta todas las animaciones bajo `gsap.matchMedia()`: solo se ejecutan con
 * `prefers-reduced-motion: no-preference` y se revierten solas si la preferencia cambia.
 * Cada sección vive en su propio `gsap.context()`, acotado a su elemento, y se monta como un
 * trabajo independiente del planificador. Devuelve la función de limpieza.
 */
export function registerAnimations(
  gsap: GsapFull,
  ScrollTrigger: object,
  root: Document = document,
  { schedule = runNow, onReady }: RegisterOptions = {},
): () => void {
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();

  mm.add(MEDIA.motionOK, () => {
    const contexts: Context[] = [];
    const jobs = SECTIONS.map(([selector, animate]) => () => {
      const section = root.querySelector<HTMLElement>(selector);
      if (section) contexts.push(gsap.context(() => animate(gsap, section), section));
    });
    jobs.push(() => contexts.push(gsap.context(() => animateReveals(gsap, root), root)));
    jobs.push(() => contexts.push(gsap.context(() => animateHeadings(gsap, root), root)));
    const cancel = schedule(jobs, onReady);

    // Transición del hero a Servicios (patita), en todas las pantallas, tras el primer scroll.
    const hero = heroOf(root);
    const stopHero = hero ? onFirstScroll(gsap, hero, animateHeroZoom) : () => {};

    return () => {
      cancel();
      for (const context of contexts) context.revert();
      stopHero();
    };
  });

  mm.add(MEDIA.motionOKDesktop, () => {
    const steps = root.querySelector<HTMLElement>('#como-funciona');
    if (steps) gsap.context(() => animateStepsProgress(gsap, steps), steps);
  });

  mm.add(MEDIA.motionOKPointer, () => {
    const hero = heroOf(root);
    return hero ? animateHeroPointer(gsap, hero) : undefined;
  });

  return () => mm.revert();
}
