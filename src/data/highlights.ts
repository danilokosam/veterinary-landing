import { HighlightsSchema } from './schemas';

/**
 * Franja de servicios bajo el hero (4 tarjetas), cada una con su foto fija.
 * Imágenes: claves del registro de assets.
 * ⚠️ Fotos CC0 / dominio público provisionales (ver src/assets/images/CREDITS.md).
 */
export const highlights = HighlightsSchema.parse([
  {
    id: 'consulta-general',
    title: 'Consulta general',
    description: 'Revisiones completas y diagnóstico preciso para perros y gatos.',
    image: 'consulta-veterinaria-gato',
    imageAlt: 'Veterinaria con uniforme azul revisando a un gatito en la camilla',
  },
  {
    id: 'vacunacion',
    title: 'Vacunación',
    description: 'Planes de vacunación y desparasitación adaptados a cada etapa.',
    image: 'vacunacion-perro-inyeccion',
    imageAlt: 'Veterinaria vacunando a un perro mientras su dueño lo sujeta',
  },
  {
    id: 'cirugia',
    title: 'Cirugía',
    description: 'Quirófano equipado, anestesia monitorizada y recuperación cuidada.',
    image: 'cirugia-operacion-perro',
    imageAlt: 'Veterinarios con guantes operando a un perro anestesiado',
  },
  {
    id: 'urgencias',
    title: 'Urgencias 24 h',
    description: 'Atención inmediata por WhatsApp a cualquier hora del día.',
    image: 'urgencias-perro-collar',
    imageAlt: 'Perro con collar isabelino y la pata vendada descansando en el suelo',
  },
]);
