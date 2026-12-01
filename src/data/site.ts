import { SiteSeoSchema } from './schemas';

export const siteSeo = SiteSeoSchema.parse({
  title: 'Veterinaria en Madrid | Citas y urgencias por WhatsApp',
  description:
    'Clínica veterinaria en Madrid: consulta, vacunas, cirugía y urgencias 24 h. Pide cita para tu perro o gato en segundos por WhatsApp.',
  locale: 'es_ES',
  ogImage: {
    src: '/og-image.png',
    alt: 'Clínica Veterinaria Huella Viva: cita por WhatsApp',
    width: 1200,
    height: 630,
  },
});
