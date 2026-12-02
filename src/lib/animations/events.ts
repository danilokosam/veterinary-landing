/**
 * Eventos entre la coreografía (chunk diferido de GSAP) y los scripts de las secciones.
 * Módulo sin dependencias: los scripts inline lo importan sin arrastrar GSAP al JS inicial.
 */

/** La sección de opiniones lo emite cuando el scroll pide otra opinión (detail: índice). */
export const TESTIMONIAL_INDEX_EVENT = 'testimonials:index';
