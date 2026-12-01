import {
  PET_TYPES,
  PREFERRED_TIMES,
  URGENCY_LEVELS,
  labelOf,
  type ContactFormData,
} from './schema';

export interface MessageOptions {
  clinicName: string;
}

/** Evita que el usuario aplique formato de WhatsApp (*negrita*, _cursiva_, ~tachado~, `mono`). */
const stripFormatting = (value: string): string =>
  value
    .replace(/[*_~`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

/**
 * Compone el mensaje pre-rellenado de WhatsApp. Espera datos ya validados por
 * `ContactFormSchema` (sanitizados), por eso solo neutraliza el formato.
 */
export function buildWhatsAppMessage(
  data: ContactFormData,
  { clinicName }: MessageOptions,
): string {
  const lines = [
    `¡Hola, ${clinicName}! Quiero solicitar una cita.`,
    '',
    `*Dueño/a:* ${stripFormatting(data.ownerName)}`,
    `*Mascota:* ${stripFormatting(data.petName)} (${labelOf(PET_TYPES, data.petType)})`,
    `*Motivo:* ${stripFormatting(data.reason)}`,
    `*Urgencia:* ${labelOf(URGENCY_LEVELS, data.urgency)}`,
    `*Horario preferido:* ${labelOf(PREFERRED_TIMES, data.preferredTime)}`,
    '',
    'Enviado desde la web.',
  ];
  return lines.join('\n');
}
