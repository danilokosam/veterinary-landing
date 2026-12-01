import { StepsSchema } from './schemas';

/** Sección "Pasos para cuidar a tu mascota" (4 columnas). */
export const steps = StepsSchema.parse([
  {
    number: 1,
    title: 'Elige el servicio',
    description: 'Consulta, vacunas, cirugía o urgencia: dinos qué necesita tu mascota.',
    icon: 'search',
  },
  {
    number: 2,
    title: 'Escríbenos por WhatsApp',
    description: 'Rellena el formulario y te abrimos WhatsApp con el mensaje listo para enviar.',
    icon: 'chat',
  },
  {
    number: 3,
    title: 'Ven a consulta',
    description: 'Te confirmamos la hora y te atiende un veterinario colegiado, sin esperas.',
    icon: 'stethoscope',
  },
  {
    number: 4,
    title: 'Seguimiento cercano',
    description: 'Te acompañamos después de la visita con recordatorios y revisiones.',
    icon: 'heart',
  },
]);
