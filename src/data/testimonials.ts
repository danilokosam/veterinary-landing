import { TestimonialsSchema } from './schemas';

/** ⚠️ DATOS DE EJEMPLO — sustituir por reseñas reales y verificables. */
export const testimonials = TestimonialsSchema.parse([
  {
    id: 'ana-coco',
    author: 'Ana R.',
    petName: 'Coco',
    quote:
      'Escribí por WhatsApp un domingo por la noche y en media hora estábamos atendidos. Trato humano y profesional de verdad.',
    rating: 5,
    image: 'cliente-ana',
  },
  {
    id: 'javier-mia',
    author: 'Javier P.',
    petName: 'Mía',
    quote:
      'Operaron a Mía de una rodilla y el seguimiento fue impecable. Nos explicaron cada paso.',
    rating: 5,
  },
  {
    id: 'lucia-nala',
    author: 'Lucía G.',
    petName: 'Nala',
    quote:
      'Pedir cita es facilísimo y nunca hemos esperado más de diez minutos. Nala entra contenta.',
    rating: 5,
  },
]);
