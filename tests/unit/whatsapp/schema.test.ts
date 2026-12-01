import { describe, expect, it } from 'vitest';
import {
  ContactFormSchema,
  FIELD_LIMITS,
  PET_TYPES,
  PREFERRED_TIMES,
  URGENCY_LEVELS,
} from '@/lib/whatsapp/schema';

const valid = {
  ownerName: 'María López',
  petName: 'Luna',
  petType: 'perro',
  reason: 'Revisión anual y vacuna de la rabia',
  urgency: 'pronto',
  preferredTime: 'manana',
};

const fieldError = (input: unknown, field: string): string | undefined => {
  const result = ContactFormSchema.safeParse(input);
  if (result.success) return undefined;
  return result.error.issues.find((issue) => issue.path[0] === field)?.message;
};

describe('ContactFormSchema', () => {
  it('acepta un formulario válido', () => {
    expect(ContactFormSchema.parse(valid)).toEqual(valid);
  });

  it('sanitiza los campos de texto antes de validarlos', () => {
    const parsed = ContactFormSchema.parse({
      ...valid,
      ownerName: '  María\u200B   López ',
      reason: 'Revisión\n\nanual   y vacuna de la rabia',
    });
    expect(parsed.ownerName).toBe('María López');
    expect(parsed.reason).toBe('Revisión anual y vacuna de la rabia');
  });

  it('descarta claves desconocidas', () => {
    expect(ContactFormSchema.parse({ ...valid, admin: true })).not.toHaveProperty('admin');
  });

  it('valida la longitud del nombre del dueño después de sanitizar', () => {
    expect(fieldError({ ...valid, ownerName: ' A ' }, 'ownerName')).toMatch(/nombre/i);
    expect(fieldError({ ...valid, ownerName: '\u200B\u200B' }, 'ownerName')).toBeDefined();
    expect(
      fieldError({ ...valid, ownerName: 'x'.repeat(FIELD_LIMITS.ownerName.max + 1) }, 'ownerName'),
    ).toBeDefined();
  });

  it('exige el nombre de la mascota', () => {
    expect(fieldError({ ...valid, petName: '' }, 'petName')).toMatch(/mascota/i);
  });

  it('exige un motivo con detalle mínimo y longitud máxima', () => {
    expect(fieldError({ ...valid, reason: 'Tos' }, 'reason')).toMatch(/motivo/i);
    expect(
      fieldError({ ...valid, reason: 'x'.repeat(FIELD_LIMITS.reason.max + 1) }, 'reason'),
    ).toBeDefined();
  });

  it('solo admite tipos de mascota, urgencias y horarios del catálogo', () => {
    expect(fieldError({ ...valid, petType: 'dragón' }, 'petType')).toMatch(/tipo de mascota/i);
    expect(fieldError({ ...valid, urgency: 'ya' }, 'urgency')).toMatch(/urgencia/i);
    expect(fieldError({ ...valid, preferredTime: 'noche' }, 'preferredTime')).toMatch(/horario/i);
  });

  it('da un mensaje en español por campo ausente', () => {
    const result = ContactFormSchema.safeParse({});
    expect(result.success).toBe(false);
    const fields = result.error?.issues.map((issue) => issue.path[0]);
    expect(fields).toEqual(
      expect.arrayContaining([
        'ownerName',
        'petName',
        'petType',
        'reason',
        'urgency',
        'preferredTime',
      ]),
    );
    for (const issue of result.error?.issues ?? []) {
      expect(issue.message).not.toMatch(/invalid|expected|required/i);
    }
  });

  it('expone catálogos con etiquetas legibles para la UI', () => {
    for (const catalog of [PET_TYPES, URGENCY_LEVELS, PREFERRED_TIMES]) {
      expect(catalog.length).toBeGreaterThan(1);
      for (const option of catalog) {
        expect(option.value).toMatch(/^[a-z_]+$/);
        expect(option.label.length).toBeGreaterThan(1);
      }
    }
  });
});
