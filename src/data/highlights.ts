import { HighlightsSchema } from './schemas';

/** Franja horizontal bajo el hero (4 tarjetas). Imágenes: claves del registro de assets. */
export const highlights = HighlightsSchema.parse([
  {
    id: 'consulta-general',
    title: 'Consulta general',
    description: 'Revisiones completas y diagnóstico preciso para perros y gatos.',
    image: 'gato-atigrado',
    imageAlt: 'Gato atigrado de ojos verdes mirando a cámara',
  },
  {
    id: 'vacunacion',
    title: 'Vacunación',
    description: 'Planes de vacunación y desparasitación adaptados a cada etapa.',
    image: 'perro-salchicha',
    imageAlt: 'Perro salchicha con la boca abierta, contento',
  },
  {
    id: 'cirugia',
    title: 'Cirugía',
    description: 'Quirófano equipado, anestesia monitorizada y recuperación cuidada.',
    image: 'perro-dalmata',
    imageAlt: 'Dálmata relamiéndose sobre fondo oscuro',
  },
  {
    id: 'urgencias',
    title: 'Urgencias 24 h',
    description: 'Atención inmediata por WhatsApp a cualquier hora del día.',
    image: 'cachorro-negro',
    imageAlt: 'Cachorro negro de mirada tierna',
  },
]);
