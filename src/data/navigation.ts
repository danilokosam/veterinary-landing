import { buildWhatsAppUrl } from '@/lib/whatsapp/url';
import { clinic } from './clinic';
import { NavigationSchema } from './schemas';

/** Ids de las secciones de la landing (anclas). Fuente de verdad para navegación y tests. */
export const SECTION_IDS = [
  'inicio',
  'servicios',
  'como-funciona',
  'equipo',
  'opiniones',
  'cita',
  'contacto',
] as const;
export type SectionId = (typeof SECTION_IDS)[number];

export const navigation = NavigationSchema.parse([
  { label: 'Inicio', href: '#inicio' },
  { label: 'Servicios', href: '#servicios' },
  { label: 'Cómo funciona', href: '#como-funciona' },
  { label: 'Equipo', href: '#equipo' },
  { label: 'Opiniones', href: '#opiniones' },
]);

/** CTA principal de la navbar (destino: formulario). */
export const primaryCta = { label: 'Pedir cita', href: '#cita' } as const;

/** CTA secundario de la navbar: conversación directa por WhatsApp (KPI secundario). */
export const chatCta = {
  label: 'Escríbenos',
  href: buildWhatsAppUrl(clinic.whatsapp, `¡Hola, ${clinic.shortName}! Quería hacer una consulta.`),
} as const;
