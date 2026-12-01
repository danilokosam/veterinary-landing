import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { registerAnimations } from './register';
import type { GsapFull } from './types';

/**
 * Punto de entrada del chunk diferido de animaciones (GSAP + ScrollTrigger).
 * Lo importa dinámicamente `AnimationLoader.astro`; nunca forma parte del JS inicial.
 */
export function bootAnimations(): () => void {
  const cleanup = registerAnimations(gsap as unknown as GsapFull, ScrollTrigger);
  document.documentElement.dataset['animations'] = 'ready';
  return cleanup;
}
