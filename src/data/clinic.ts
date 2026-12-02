import { ClinicSchema } from './schemas';

/**
 * ⚠️ DATOS DE EJEMPLO — sustituir por los reales antes de publicar.
 * Ojo: el número de WhatsApp de ejemplo podría pertenecer a alguien real;
 * no lo uses para pruebas manuales de envío.
 */
export const clinic = ClinicSchema.parse({
  name: 'Clínica Veterinaria Huella Viva',
  shortName: 'Huella Viva',
  tagline: 'Medicina veterinaria cercana, moderna y sin esperas.',
  description:
    'Clínica veterinaria en Madrid con consulta general, vacunación, cirugía, diagnóstico por imagen y urgencias para perros, gatos y exóticos.',
  phone: '+34600000000',
  phoneDisplay: '+34 600 000 000',
  whatsapp: '34600000000',
  email: 'hola@huellaviva.example',
  address: {
    street: 'Calle Ejemplo 12, local 3',
    locality: 'Madrid',
    region: 'Comunidad de Madrid',
    postalCode: '28001',
    country: 'ES',
  },
  geo: { latitude: 40.4251, longitude: -3.6884 },
  mapsUrl: 'https://maps.google.com/?q=40.4251,-3.6884',
  openingHours: [
    {
      days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      opens: '09:00',
      closes: '20:30',
    },
    { days: ['Saturday'], opens: '10:00', closes: '14:00' },
  ],
  openingHoursDisplay: [
    'Lunes a viernes: 9:00 – 20:30',
    'Sábados: 10:00 – 14:00',
    'Urgencias 24 h por WhatsApp',
  ],
  emergency24h: true,
  priceRange: '$$',
  areaServed: ['Madrid', 'Alcobendas', 'Pozuelo de Alarcón'],
  social: [
    { network: 'instagram', url: 'https://www.instagram.com/huellaviva.example' },
    { network: 'facebook', url: 'https://www.facebook.com/huellaviva.example' },
    { network: 'tiktok', url: 'https://www.tiktok.com/@huellaviva.example' },
  ],
  foundedYear: 2012,
  timeZone: 'Europe/Madrid',
});
