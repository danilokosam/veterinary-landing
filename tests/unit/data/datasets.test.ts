import { describe, expect, it } from 'vitest';
import { clinic } from '@/data/clinic';
import { pageContent } from '@/data/content';
import { highlights } from '@/data/highlights';
import { chatCta, navigation, SECTION_IDS } from '@/data/navigation';
import {
  ClinicSchema,
  HighlightsSchema,
  NavigationSchema,
  PageContentSchema,
  SiteSeoSchema,
  StepsSchema,
  TeamSchema,
  TestimonialsSchema,
} from '@/data/schemas';
import { siteSeo } from '@/data/site';
import { steps } from '@/data/steps';
import { team } from '@/data/team';
import { testimonials } from '@/data/testimonials';
import { isValidPhone } from '@/lib/whatsapp/phone';

/** Los datos se validan al importarse (build); aquí lo blindamos con tests explícitos. */
describe('datasets de la clínica', () => {
  it.each([
    ['clinic', ClinicSchema, clinic],
    ['highlights', HighlightsSchema, highlights],
    ['steps', StepsSchema, steps],
    ['team', TeamSchema, team],
    ['testimonials', TestimonialsSchema, testimonials],
    ['navigation', NavigationSchema, navigation],
    ['siteSeo', SiteSeoSchema, siteSeo],
    ['pageContent', PageContentSchema, pageContent],
  ] as const)('%s cumple su esquema', (_name, schema, data) => {
    expect(schema.safeParse(data).success).toBe(true);
  });

  it('el WhatsApp de la clínica es un número válido para wa.me', () => {
    expect(isValidPhone(clinic.whatsapp)).toBe(true);
  });

  it('la franja de destacados tiene al menos 4 elementos (diseño de 4 columnas)', () => {
    expect(highlights.length).toBeGreaterThanOrEqual(4);
  });

  it('hay al menos un especialista destacado y un testimonio', () => {
    expect(team.length).toBeGreaterThanOrEqual(1);
    expect(testimonials.length).toBeGreaterThanOrEqual(1);
  });

  it('cada enlace de navegación apunta a una sección existente', () => {
    for (const item of navigation) {
      expect(SECTION_IDS).toContain(item.href.replace('#', ''));
    }
  });

  it('las secciones de la landing siguen el orden de la referencia', () => {
    expect(SECTION_IDS).toEqual([
      'inicio',
      'servicios',
      'como-funciona',
      'equipo',
      'opiniones',
      'cita',
      'contacto',
    ]);
  });

  it('todos los CTA internos del contenido apuntan a secciones existentes', () => {
    const hrefs = [
      pageContent.hero.primaryCta.href,
      pageContent.hero.secondaryCta.href,
      pageContent.hero.helpCta.href,
      pageContent.hero.card.cta.href,
      chatCta.href,
      pageContent.team.cta.href,
    ];
    for (const href of hrefs.filter((h) => h.startsWith('#'))) {
      expect(SECTION_IDS).toContain(href.slice(1));
    }
  });

  it('el manifiesto son 3–5 palabras sueltas y cortas (caben a pantalla completa en 320 px)', () => {
    const { lines } = pageContent.manifesto;
    expect(lines.length).toBeGreaterThanOrEqual(3);
    expect(lines.length).toBeLessThanOrEqual(5);
    for (const line of lines) {
      expect(line).toMatch(/^\S+$/);
      expect(line.length).toBeLessThanOrEqual(12);
    }
  });

  it('el esquema rechaza un manifiesto con frases en lugar de palabras', () => {
    const bad = {
      ...pageContent,
      manifesto: { ...pageContent.manifesto, lines: ['Uno', 'Dos tres', 'Cuatro'] },
    };
    expect(PageContentSchema.safeParse(bad).success).toBe(false);
  });

  it('el "Escríbenos" del nav abre WhatsApp con un saludo de la clínica', () => {
    expect(chatCta.href).toMatch(/^https:\/\/wa\.me\/\d+\?text=/);
    expect(decodeURIComponent(chatCta.href)).toContain(clinic.shortName);
  });

  it('cada servicio tiene una foto fija y propia (no se repite entre servicios)', () => {
    const keys = highlights.map((h) => h.image);
    expect(new Set(keys).size).toBe(keys.length);
    for (const item of highlights) expect(item.imageAlt.length, item.id).toBeGreaterThan(10);
  });
});
