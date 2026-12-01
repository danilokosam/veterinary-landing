// zod/mini: misma semántica que zod, pero tree-shakeable (~5 KB frente a ~24 KB en el cliente).
import * as z from 'zod/mini';
import { sanitizeText } from './sanitize';

export const FIELD_LIMITS = {
  ownerName: { min: 2, max: 60 },
  petName: { min: 1, max: 40 },
  reason: { min: 10, max: 500 },
} as const;

export const PET_TYPES = [
  { value: 'perro', label: 'Perro' },
  { value: 'gato', label: 'Gato' },
  { value: 'ave', label: 'Ave' },
  { value: 'conejo', label: 'Conejo' },
  { value: 'roedor', label: 'Roedor' },
  { value: 'reptil', label: 'Reptil' },
  { value: 'otro', label: 'Otro' },
] as const;

export const URGENCY_LEVELS = [
  { value: 'urgente', label: 'Urgente (hoy mismo)' },
  { value: 'pronto', label: 'En los próximos días' },
  { value: 'flexible', label: 'Sin prisa' },
] as const;

export const PREFERRED_TIMES = [
  { value: 'manana', label: 'Mañana' },
  { value: 'tarde', label: 'Tarde' },
  { value: 'cualquiera', label: 'Cualquier horario' },
] as const;

type Option = { readonly value: string; readonly label: string };
type Values<T extends readonly Option[]> = T[number]['value'];

const valuesOf = <T extends readonly [Option, ...Option[]]>(options: T) =>
  options.map((option) => option.value) as unknown as [Values<T>, ...Values<T>[]];

/** Texto libre: se sanitiza (overwrite conserva el tipo string) y después se valida. */
const text = (limits: { min: number; max: number }, tooShort: string, tooLong: string) =>
  z
    .string({ error: tooShort })
    .check(
      z.overwrite(sanitizeText),
      z.minLength(limits.min, { error: tooShort }),
      z.maxLength(limits.max, { error: tooLong }),
    );

export const ContactFormSchema = z.object({
  ownerName: text(
    FIELD_LIMITS.ownerName,
    `Escribe tu nombre (mínimo ${FIELD_LIMITS.ownerName.min} caracteres).`,
    `Tu nombre no puede superar ${FIELD_LIMITS.ownerName.max} caracteres.`,
  ),
  petName: text(
    FIELD_LIMITS.petName,
    'Escribe el nombre de tu mascota.',
    `El nombre de la mascota no puede superar ${FIELD_LIMITS.petName.max} caracteres.`,
  ),
  petType: z.enum(valuesOf(PET_TYPES), { error: 'Selecciona el tipo de mascota.' }),
  reason: text(
    FIELD_LIMITS.reason,
    `Cuéntanos el motivo de la consulta (mínimo ${FIELD_LIMITS.reason.min} caracteres).`,
    `El motivo no puede superar ${FIELD_LIMITS.reason.max} caracteres.`,
  ),
  urgency: z.enum(valuesOf(URGENCY_LEVELS), { error: 'Indica el nivel de urgencia.' }),
  preferredTime: z.enum(valuesOf(PREFERRED_TIMES), { error: 'Elige un horario preferido.' }),
});

export type ContactFormData = z.infer<typeof ContactFormSchema>;
export type ContactFormField = keyof ContactFormData;

export const labelOf = <T extends readonly Option[]>(options: T, value: Values<T>): string =>
  options.find((option) => option.value === value)?.label ?? value;
