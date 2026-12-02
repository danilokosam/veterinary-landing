import { buildWhatsAppUrl } from '@/lib/whatsapp/url';
import { clinic } from './clinic';
import { PageContentSchema } from './schemas';

/** Textos de la landing. Separados de los componentes para poder editarlos sin tocar UI. */
export const pageContent = PageContentSchema.parse({
  hero: {
    eyebrow: `Clínica veterinaria en ${clinic.address.locality}`,
    title: 'Cuidamos de quien',
    titleAccent: 'más quieres',
    subtitle:
      'Veterinarios colegiados, diagnóstico en el día y urgencias 24 h. Pide cita en segundos por WhatsApp y te atendemos sin esperas.',
    primaryCta: { label: 'Pedir cita por WhatsApp', href: '#cita' },
    secondaryCta: {
      label: 'Urgencias 24 h',
      href: buildWhatsAppUrl(
        clinic.whatsapp,
        `¡Hola, ${clinic.shortName}! Tengo una URGENCIA con mi mascota.`,
      ),
    },
    trust: [
      { value: '+12.000', label: 'mascotas atendidas' },
      { value: '4,9 ★', label: 'valoración media' },
      { value: '24 h', label: 'urgencias' },
    ],
    helpCta: { label: '¿Cómo podemos ayudarte?', href: '#servicios' },
    scrollHint: '(Desliza)',
    card: {
      title: 'Veterinario de guardia',
      text: 'Atendemos hoy y respondemos en minutos, también los fines de semana.',
      cta: { label: 'Pide cita en un minuto', href: '#cita' },
    },
    image: 'hero-golden',
    imageAlt: 'Golden retriever mirando a cámara con expresión tranquila',
  },
  highlights: {
    eyebrow: 'Servicios',
    title: 'Todo lo que tu mascota necesita, en un solo lugar',
  },
  manifesto: {
    eyebrow: 'Nuestra forma de cuidar',
    lines: ['Miramos', 'Escuchamos', 'Cuidamos', 'Acompañamos'],
    text: 'Cada consulta empieza escuchando, a ti y a tu mascota. Diagnosticamos sin prisas, te explicamos cada paso y seguimos a tu lado cuando volvéis a casa.',
  },
  steps: {
    eyebrow: 'Cómo funciona',
    title: 'Cuatro pasos para cuidar a tu mascota',
    subtitle:
      'Sin llamadas en espera ni formularios eternos: de tu móvil a la consulta en minutos.',
  },
  team: {
    eyebrow: 'Nuestro equipo',
    title: 'Manos expertas, trato de familia',
    cta: { label: 'Pedir cita con la Dra. Martín', href: '#cita' },
  },
  testimonials: {
    eyebrow: 'Opiniones',
    title: 'Lo que dicen las familias que confían en nosotros',
  },
  form: {
    eyebrow: 'Cita por WhatsApp',
    title: 'Pide tu cita en menos de un minuto',
    subtitle:
      'Rellena los datos y te abrimos WhatsApp con el mensaje preparado. Solo tienes que pulsar enviar.',
    benefits: [
      'Respuesta en minutos en horario de clínica',
      'Urgencias atendidas las 24 horas',
      'Sin registros ni contraseñas',
    ],
    submitLabel: 'Enviar por WhatsApp',
    successTitle: '¡Listo! Hemos abierto WhatsApp',
    successBody:
      'Revisa el mensaje y pulsa enviar. Si WhatsApp no se ha abierto, usa el botón de abajo.',
    errorSummary: 'Revisa los campos marcados para poder enviar tu solicitud.',
    privacyNote:
      'No guardamos tus datos: el mensaje se envía directamente desde tu WhatsApp a la clínica.',
  },
  marquee: ['Perros', 'Gatos', 'Conejos', 'Aves', 'Reptiles', 'Exóticos', 'Urgencias 24 h'],
  footer: {
    about:
      'Desde 2012 cuidamos de perros, gatos y exóticos con medicina moderna, tecnología de diagnóstico y, sobre todo, mucho cariño.',
  },
});
