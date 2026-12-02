import { MOTION } from './config';
import { TESTIMONIAL_INDEX_EVENT } from './events';
import type { GsapLike, GsapPointer } from './types';
import {
  isBelowFold,
  parallaxRange,
  pointerOffset,
  progressToIndex,
  scatterOffset,
} from './viewport';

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
 * Transición del hero a Servicios (todas las pantallas, ideas de los vídeos de referencia). Mientras el hero
 * está fijo (sticky en CSS): el texto y los adornos se desvanecen, el perro se acerca un poco, una
 * patita coral crece desde el centro y una capa coral termina de cubrir la pantalla. Al soltarse
 * el hero, debajo ya está Servicios (coral): se entra sin corte. Como la salida móvil, `register`
 * la monta tras el primer scroll; con el scroll arriba, el hero es el HTML estático.
 */
export function animateHeroZoom(gsap: GsapLike, hero: HTMLElement): void {
  const frame = hero.querySelector('[data-hero-frame]');
  if (!frame) return;
  const { scrub, textY, fadeEnd, frameScale, pawStart, pawFrom, pawFade, coverStart, coralAt } =
    MOTION.heroZoom;
  const nav = document.querySelector<HTMLElement>('[data-nav]');

  // Disparador: el separador que sigue al hero (no es sticky; medir el hero, ya pegado, daría
  // posiciones desplazadas). Mientras lo recorres, el hero está fijo con su final a la vista.
  const spacer = hero.closest('[data-hero-zoom]')?.querySelector('[data-hero-spacer]');
  if (!spacer) return;
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: spacer,
      start: 'top bottom',
      end: 'bottom bottom',
      scrub,
      invalidateOnRefresh: true,
      // Con la pantalla ya en coral, el nav adopta el tono de Servicios (y vuelve al subir).
      onUpdate: ({ progress }: { progress: number }) => {
        const theme = progress >= coralAt ? 'coral' : 'dark';
        if (nav && nav.dataset['navTheme'] !== theme) nav.dataset['navTheme'] = theme;
      },
    },
  });

  const text = hero.querySelector('[data-hero-text]');
  if (text) tl.to(text, { opacity: 0, y: textY, ease: 'none', duration: fadeEnd }, 0);
  // Adornos y bloques secundarios (palabra gigante, etiquetas, tarjeta…): [data-hero-fade].
  const faded = all(hero, '[data-decor-layer], [data-hero-fade]');
  if (faded.length) tl.to(faded, { opacity: 0, ease: 'none', duration: fadeEnd }, 0);
  tl.to(frame, { scale: frameScale, ease: 'none', duration: 0.6 }, 0);

  const paw = hero.querySelector('[data-hero-paw]');
  if (paw) {
    // Opaca casi al instante (translúcida sobre la foto se vería turbia) y después crece.
    tl.fromTo(paw, { opacity: 0 }, { opacity: 1, ease: 'none', duration: pawFade }, pawStart);
    tl.fromTo(
      paw,
      { scale: pawFrom },
      { scale: 1, ease: 'none', duration: 1 - pawStart },
      pawStart,
    );
  }
  const cover = hero.querySelector('[data-hero-cover]');
  if (cover) tl.to(cover, { opacity: 1, ease: 'none', duration: 1 - coverStart }, coverStart);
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
 * Manifiesto cinético: palabras gigantes que se cruzan en sentidos opuestos con el scroll.
 * `data-manifesto-line` lleva el sentido (1 → hacia la izquierda, -1 → hacia la derecha).
 * El recorrido es simétrico: con la sección centrada, cada palabra está en su sitio del HTML.
 */
export function animateManifesto(gsap: GsapLike, section: HTMLElement): void {
  const { xPercent, scrub } = MOTION.manifesto;
  for (const line of all(section, '[data-manifesto-line]')) {
    const dir = Number(line.dataset['manifestoLine']) < 0 ? -1 : 1;
    gsap.fromTo(
      line,
      { xPercent: dir * xPercent },
      {
        xPercent: -dir * xPercent,
        ease: 'none',
        scrollTrigger: scrubbed(section, 'top bottom', 'bottom top', scrub),
      },
    );
  }
}

/**
 * Servicios: la foto de cada tarjeta (siempre la misma) se desplaza dentro de su marco al ritmo
 * del scroll. Disparador: su propia tarjeta (en móvil van en un carrusel horizontal).
 */
export function animateServiceParallax(gsap: GsapLike, section: HTMLElement): void {
  const { yPercent, scrub } = MOTION.serviceParallax;
  for (const card of all(section, '[data-highlight]')) {
    const layer = card.querySelector('[data-service-parallax]');
    if (!layer) continue;
    gsap.fromTo(
      layer,
      { yPercent: -yPercent },
      {
        yPercent,
        ease: 'none',
        scrollTrigger: scrubbed(card, 'top bottom', 'bottom top', scrub),
      },
    );
  }
}

/** Equipo (idea del vídeo): las letras del nombre llegan dispersas y se juntan con el scroll. */
export function animateTeamName(gsap: GsapLike, section: HTMLElement): void {
  const heading = section.querySelector('[data-scatter]');
  if (!heading || !isBelowFold(heading)) return;
  const { scrub, start, end } = MOTION.teamName;
  all(heading, '[data-letter]').forEach((letter, index) => {
    gsap.fromTo(
      letter,
      { ...scatterOffset(index, MOTION.teamName), opacity: 0 },
      {
        x: 0,
        y: 0,
        rotation: 0,
        opacity: 1,
        ease: 'none',
        scrollTrigger: scrubbed(heading, start, end, scrub),
      },
    );
  });
}

/** Equipo: la foto se destapa (el marco crece de 0,8 a 1 y la foto se aleja de 1,3 a 1). */
export function animateTeamReveal(gsap: GsapLike, section: HTMLElement): void {
  const frame = section.querySelector('[data-team-photo-frame]');
  if (!frame || !isBelowFold(frame)) return;
  const { frameFrom, photoFrom, scrub, start, end } = MOTION.teamReveal;
  const st = () => scrubbed(frame, start, end, scrub);
  gsap.fromTo(frame, { scale: frameFrom }, { scale: 1, ease: 'none', scrollTrigger: st() });
  const photo = frame.querySelector('[data-team-photo]');
  if (photo)
    gsap.fromTo(photo, { scale: photoFrom }, { scale: 1, ease: 'none', scrollTrigger: st() });
}

export { TESTIMONIAL_INDEX_EVENT };

/**
 * Opiniones (idea del vídeo: lista de nombres con el activo resaltado): al recorrer la sección,
 * cada tramo del scroll activa una opinión. Solo avisa (evento); el carrusel decide cómo moverse.
 */
export function animateTestimonialsScroll(gsap: GsapLike, section: HTMLElement): void {
  const count = all(section, '[data-slide]').length;
  if (count < 2) return;
  let current = -1;
  gsap.timeline({
    scrollTrigger: {
      trigger: section,
      ...MOTION.testimonialsScroll,
      onUpdate: ({ progress }: { progress: number }) => {
        const index = progressToIndex(progress, count);
        if (index === current) return;
        current = index;
        section.dispatchEvent(new CustomEvent(TESTIMONIAL_INDEX_EVENT, { detail: index }));
      },
    },
  });
}

/* ───────────── Micro-interacciones de entrada (once, ≤ 0,7 s) ───────────── */

/** Equipo: texto escalonado y checks (la foto la destapa animateTeamReveal, con scroll). */
export function animateTeamEntrance(gsap: GsapLike, section: HTMLElement): void {
  const items = all(section, '[data-team-item]');
  const first = items[0];
  if (first && isBelowFold(first)) {
    gsap.from(items, { ...MOTION.text, scrollTrigger: once(first) });
    const checks = all(section, '[data-check]');
    if (checks.length) gsap.from(checks, { ...MOTION.check, scrollTrigger: once(first) });
  }
}

/** Testimonios: estrellas escalonadas. */
export function animateStars(gsap: GsapLike, section: HTMLElement): void {
  const stars = all(section, '[data-star]');
  const first = stars[0];
  if (!first || !isBelowFold(first)) return;
  gsap.from(stars, { ...MOTION.stars, scrollTrigger: once(first) });
}

/** Formulario: los beneficios entran desde la izquierda. */
export function animateFormEntrance(gsap: GsapLike, section: HTMLElement): void {
  const benefits = all(section, '[data-benefit]');
  const first = benefits[0];
  if (!first || !isBelowFold(first)) return;
  gsap.from(benefits, { ...MOTION.benefits, scrollTrigger: once(first) });
}

/** Footer: columnas escalonadas. */
export function animateFooter(gsap: GsapLike, footer: HTMLElement): void {
  const columns = all(footer, '[data-footer-col]');
  const first = columns[0];
  if (!first || !isBelowFold(first)) return;
  gsap.from(columns, { ...MOTION.footer, scrollTrigger: once(first) });
}

/**
 * Hero (solo puntero fino): la capa decorativa sigue al cursor ±6 px con quickTo. Se anima la
 * CAPA, no cada forma, para no chocar con el parallax de scroll de las formas.
 * Devuelve la limpieza del listener.
 */
export function animateHeroPointer(gsap: GsapPointer, hero: HTMLElement): () => void {
  const layer = hero.querySelector('[data-decor-layer]');
  if (!layer) return () => {};
  const { max, duration, ease } = MOTION.pointer;
  const toX = gsap.quickTo(layer, 'x', { duration, ease });
  const toY = gsap.quickTo(layer, 'y', { duration, ease });
  const onMove = (event: Event) => {
    const { clientX, clientY } = event as PointerEvent;
    const { x, y } = pointerOffset(clientX, clientY, hero.getBoundingClientRect(), max);
    toX(x);
    toY(y);
  };
  hero.addEventListener('pointermove', onMove, { passive: true });
  return () => hero.removeEventListener('pointermove', onMove);
}
