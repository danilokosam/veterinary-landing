import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { registerAnimations } from './register';
import { runInChunks } from './scheduler';
import type { GsapFull } from './types';

/**
 * Punto de entrada del chunk diferido de animaciones (GSAP + ScrollTrigger).
 * Lo importa dinámicamente `AnimationLoader.astro`; nunca forma parte del JS inicial.
 */
export function bootAnimations(): () => void {
  // Una sección por tarea: el arranque no bloquea el hilo principal (TBT/INP).
  const cleanup = registerAnimations(gsap as unknown as GsapFull, ScrollTrigger, document, {
    schedule: runInChunks,
    onReady: () => {
      document.documentElement.dataset['animations'] = 'ready';
    },
  });

  return cleanup;
}
