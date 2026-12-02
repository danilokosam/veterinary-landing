import { z } from 'zod';

/* ───────────── Primitivos ───────────── */

const nonEmpty = (max: number) => z.string().trim().min(1).max(max);
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Formato HH:MM (24 h)');
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Usa kebab-case');

/** Clave de imagen: se resuelve contra el registro de assets (Milestone 3). */
const imageKey = slug;

/** Exige que todos los elementos tengan un `id` distinto. */
const uniqueIds = <T extends { id: string }>(items: T[], ctx: z.core.$RefinementCtx<T[]>) => {
  const seen = new Set<string>();
  items.forEach((item, index) => {
    if (seen.has(item.id)) {
      ctx.addIssue({ code: 'custom', message: `id duplicado: "${item.id}"`, path: [index, 'id'] });
    }
    seen.add(item.id);
  });
};

export const DAYS_OF_WEEK = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const;

/* ───────────── Clínica (NAP: única fuente de verdad) ───────────── */

export const OpeningHoursSchema = z
  .object({
    days: z.array(z.enum(DAYS_OF_WEEK)).min(1),
    opens: time,
    closes: time,
  })
  .refine((h) => h.opens < h.closes, {
    message: 'La hora de cierre debe ser posterior a la de apertura',
    path: ['closes'],
  });

export const SOCIAL_NETWORKS = [
  'instagram',
  'facebook',
  'tiktok',
  'youtube',
  'x',
  'google',
] as const;

export const ClinicSchema = z.object({
  name: nonEmpty(80),
  shortName: nonEmpty(30),
  tagline: nonEmpty(120),
  description: nonEmpty(300),
  /** Teléfono E.164 con "+", para `tel:` y JSON-LD. */
  phone: z.string().regex(/^\+[1-9]\d{7,14}$/, 'E.164 con "+", sin espacios'),
  phoneDisplay: nonEmpty(30),
  /** Número de WhatsApp en el formato de wa.me: solo dígitos, con prefijo de país. */
  whatsapp: z.string().regex(/^[1-9]\d{7,14}$/, 'Solo dígitos con prefijo de país, sin "+"'),
  email: z.email(),
  address: z.object({
    street: nonEmpty(120),
    locality: nonEmpty(60),
    region: nonEmpty(60),
    postalCode: nonEmpty(12),
    country: z.string().regex(/^[A-Z]{2}$/, 'Código ISO 3166-1 alfa-2'),
  }),
  geo: z.object({
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
  }),
  mapsUrl: z.url({ protocol: /^https$/ }),
  openingHours: z.array(OpeningHoursSchema).min(1),
  openingHoursDisplay: z.array(nonEmpty(60)).min(1),
  emergency24h: z.boolean(),
  priceRange: z.enum(['$', '$$', '$$$', '$$$$']),
  areaServed: z.array(nonEmpty(60)).min(1),
  social: z.array(
    z.object({ network: z.enum(SOCIAL_NETWORKS), url: z.url({ protocol: /^https$/ }) }),
  ),
  foundedYear: z.number().int().min(1900).max(2100),
  /** Zona horaria IANA de la clínica (reloj del nav). Se valida con Intl. */
  timeZone: z.string().refine((tz) => {
    try {
      new Intl.DateTimeFormat('es-ES', { timeZone: tz });
      return true;
    } catch {
      return false;
    }
  }, 'Zona horaria IANA no válida'),
});

/* ───────────── Secciones ───────────── */

export const HighlightSchema = z.object({
  id: slug,
  title: nonEmpty(40),
  description: nonEmpty(140),
  image: imageKey,
  imageAlt: nonEmpty(140),
});
export const HighlightsSchema = z.array(HighlightSchema).min(4).superRefine(uniqueIds);

export const STEP_ICONS = ['search', 'chat', 'stethoscope', 'heart'] as const;

export const StepSchema = z.object({
  number: z.number().int().positive(),
  title: nonEmpty(40),
  description: nonEmpty(200),
  icon: z.enum(STEP_ICONS),
});
export const StepsSchema = z
  .array(StepSchema)
  .length(4)
  .refine((steps) => steps.every((step, index) => step.number === index + 1), {
    message: 'Los pasos deben numerarse 1, 2, 3, 4 en orden',
  });

export const TeamMemberSchema = z.object({
  id: slug,
  name: nonEmpty(80),
  role: nonEmpty(80),
  bio: nonEmpty(400),
  credentials: z.array(nonEmpty(80)).min(1),
  image: imageKey,
  imageAlt: nonEmpty(140),
});
export const TeamSchema = z.array(TeamMemberSchema).min(1).superRefine(uniqueIds);

export const TestimonialSchema = z.object({
  id: slug,
  author: nonEmpty(60),
  petName: nonEmpty(40),
  quote: z.string().trim().min(20).max(280),
  rating: z.number().int().min(1).max(5),
  image: imageKey.optional(),
});
export const TestimonialsSchema = z.array(TestimonialSchema).min(1).superRefine(uniqueIds);

export const NavItemSchema = z.object({
  label: nonEmpty(24),
  href: z.string().regex(/^#[a-z0-9-]+$/, 'Ancla interna (#seccion)'),
});
export const NavigationSchema = z.array(NavItemSchema).min(1);

export const SiteSeoSchema = z.object({
  title: z.string().min(10).max(60),
  description: z.string().min(70).max(160),
  locale: z.string().regex(/^[a-z]{2}_[A-Z]{2}$/),
  ogImage: z.object({
    src: z.string().startsWith('/'),
    alt: nonEmpty(140),
    width: z.literal(1200),
    height: z.literal(630),
  }),
});

export type Clinic = z.infer<typeof ClinicSchema>;
export type OpeningHours = z.infer<typeof OpeningHoursSchema>;
export type Highlight = z.infer<typeof HighlightSchema>;
export type Step = z.infer<typeof StepSchema>;
export type TeamMember = z.infer<typeof TeamMemberSchema>;
export type Testimonial = z.infer<typeof TestimonialSchema>;
export type NavItem = z.infer<typeof NavItemSchema>;
export type SiteSeo = z.infer<typeof SiteSeoSchema>;

/* ───────────── Textos de la página ───────────── */

const LinkSchema = z.object({
  label: nonEmpty(40),
  href: z.string().regex(/^(#[a-z0-9-]+|https:\/\/\S+)$/, 'Ancla interna o URL https'),
});

const SectionHeadingSchema = z.object({
  eyebrow: nonEmpty(40).optional(),
  title: nonEmpty(80),
  subtitle: nonEmpty(240).optional(),
});

export const PageContentSchema = z.object({
  hero: z.object({
    eyebrow: nonEmpty(60),
    title: nonEmpty(40),
    titleAccent: nonEmpty(30),
    subtitle: nonEmpty(220),
    primaryCta: LinkSchema,
    secondaryCta: LinkSchema,
    trust: z.array(z.object({ value: nonEmpty(12), label: nonEmpty(40) })).max(3),
    /** Enlace bajo el texto de la derecha ("¿Cómo podemos ayudarte?"). */
    helpCta: LinkSchema,
    /** Pista de scroll junto al titular. */
    scrollHint: nonEmpty(20),
    /** Tarjeta de guardia de la derecha. */
    card: z.object({ title: nonEmpty(40), text: nonEmpty(120), cta: LinkSchema }),
    image: imageKey,
    imageAlt: nonEmpty(140),
  }),
  highlights: SectionHeadingSchema,
  steps: SectionHeadingSchema,
  team: SectionHeadingSchema.extend({ cta: LinkSchema }),
  testimonials: SectionHeadingSchema,
  form: SectionHeadingSchema.extend({
    benefits: z.array(nonEmpty(80)).min(1).max(4),
    submitLabel: nonEmpty(30),
    successTitle: nonEmpty(40),
    successBody: nonEmpty(200),
    errorSummary: nonEmpty(120),
    privacyNote: nonEmpty(200),
  }),
  /** Palabras gigantes del manifiesto: una por línea, sin espacios, que quepan en 320 px. */
  manifesto: z.object({
    eyebrow: nonEmpty(40),
    lines: z.array(nonEmpty(12).regex(/^\S+$/, 'Una sola palabra por línea')).min(3).max(5),
    text: nonEmpty(240),
  }),
  marquee: z.array(nonEmpty(30)).min(4).max(10),
  footer: z.object({ about: nonEmpty(300) }),
});

export type PageContent = z.infer<typeof PageContentSchema>;
export type Link = z.infer<typeof LinkSchema>;
