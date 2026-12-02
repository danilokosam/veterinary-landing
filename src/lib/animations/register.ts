import { MEDIA } from './config';
import { runNow, type Scheduler } from './scheduler';
import {
  animateFooter,
  animateFormEntrance,
  animateHeadings,
  animateHeroPointer,
  animateHeroScroll,
  animateHighlights,
  animateManifesto,
  animateMarquee,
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
  ['#como-funciona', animateSteps],
  ['#equipo', animateTeamParallax],
  ['#equipo', animateTeamEntrance],
  ['#opiniones', animateStars],
  ['#cita', animateFormEntrance],
  ['#contacto', animateFooter],
  ['[data-scroll-progress]', animateScrollProgress],
  ['[data-marquee]', animateMarquee],
  ['[data-manifesto]', animateManifesto],
];

export interface RegisterOptions {
  /** Cómo repartir la inicialización. Por defecto, síncrona; el navegador usa `runInChunks`. */
  schedule?: Scheduler;
  /** Se llama cuando todas las secciones están montadas. */
  onReady?: () => void;
}

type Context = { revert(): void };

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

    // La salida del hero se monta tras el primer scroll: cero estilos en el hero durante la carga.
    const hero = root.querySelector<HTMLElement>('#inicio');
    let heroContext: Context | undefined;
    const startHero = () => {
      if (hero && !heroContext) {
        heroContext = gsap.context(() => animateHeroScroll(gsap, hero), hero);
      }
    };
    if (hero) {
      if (window.scrollY > 0) startHero();
      else window.addEventListener('scroll', startHero, { once: true, passive: true });
    }

    return () => {
      cancel();
      for (const context of contexts) context.revert();
      window.removeEventListener('scroll', startHero);
      heroContext?.revert();
    };
  });

  mm.add(MEDIA.motionOKDesktop, () => {
    const steps = root.querySelector<HTMLElement>('#como-funciona');
    if (steps) gsap.context(() => animateStepsProgress(gsap, steps), steps);
  });

  mm.add(MEDIA.motionOKPointer, () => {
    const hero = root.querySelector<HTMLElement>('#inicio');
    return hero ? animateHeroPointer(gsap, hero) : undefined;
  });

  return () => mm.revert();
}
