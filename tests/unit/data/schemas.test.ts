import { describe, expect, it } from 'vitest';
import { ClinicSchema, HighlightsSchema, StepsSchema, TestimonialsSchema } from '@/data/schemas';
import { clinic } from '@/data/clinic';

const issuesAt = (result: { success: boolean; error?: { issues: { path: PropertyKey[] }[] } }) =>
  result.error?.issues.map((issue) => issue.path.join('.')) ?? [];

describe('ClinicSchema', () => {
  it('rechaza un número de WhatsApp que no está en formato internacional sin "+"', () => {
    const result = ClinicSchema.safeParse({ ...clinic, whatsapp: '+34 600 000 000' });
    expect(issuesAt(result)).toContain('whatsapp');
  });

  it('rechaza una zona horaria IANA inexistente (la usa el reloj del nav)', () => {
    expect(clinic.timeZone).toBe('Europe/Madrid');
    const result = ClinicSchema.safeParse({ ...clinic, timeZone: 'Madrid/Centro' });
    expect(issuesAt(result)).toContain('timeZone');
  });

  it('rechaza un teléfono que no sea E.164 con "+"', () => {
    const result = ClinicSchema.safeParse({ ...clinic, phone: '600000000' });
    expect(issuesAt(result)).toContain('phone');
  });

  it('rechaza horarios con formato inválido o con cierre antes de la apertura', () => {
    const badFormat = ClinicSchema.safeParse({
      ...clinic,
      openingHours: [{ days: ['Monday'], opens: '9:00', closes: '20:00' }],
    });
    expect(badFormat.success).toBe(false);

    const inverted = ClinicSchema.safeParse({
      ...clinic,
      openingHours: [{ days: ['Monday'], opens: '20:00', closes: '09:00' }],
    });
    expect(issuesAt(inverted)).toContain('openingHours.0.closes');
  });

  it('rechaza coordenadas fuera de rango, emails y URLs inválidas', () => {
    expect(
      ClinicSchema.safeParse({ ...clinic, geo: { latitude: 120, longitude: 0 } }).success,
    ).toBe(false);
    expect(ClinicSchema.safeParse({ ...clinic, email: 'no-es-email' }).success).toBe(false);
    expect(
      ClinicSchema.safeParse({ ...clinic, social: [{ network: 'instagram', url: 'instagram' }] })
        .success,
    ).toBe(false);
  });
});

describe('colecciones', () => {
  const highlight = {
    id: 'a',
    title: 'Vacunación',
    description: 'Planes de vacunación completos.',
    image: 'cat',
    imageAlt: 'Gato atigrado',
  };

  it('rechaza ids duplicados en los destacados', () => {
    const result = HighlightsSchema.safeParse([
      highlight,
      { ...highlight },
      { ...highlight, id: 'b' },
      { ...highlight, id: 'c' },
    ]);
    expect(result.success).toBe(false);
  });

  it('exige exactamente 4 pasos numerados de forma consecutiva desde 1', () => {
    const step = (number: number) => ({
      number,
      title: `Paso ${number}`,
      description: 'Descripción del paso.',
      icon: 'search',
    });
    expect(StepsSchema.safeParse([1, 2, 3, 4].map(step)).success).toBe(true);
    expect(StepsSchema.safeParse([1, 2, 4, 3].map(step)).success).toBe(false);
    expect(StepsSchema.safeParse([1, 2, 3].map(step)).success).toBe(false);
  });

  it('limita la valoración de los testimonios a 1–5', () => {
    const t = {
      id: 't',
      author: 'Ana',
      petName: 'Coco',
      quote: 'Un trato maravilloso con mi perro.',
      rating: 6,
    };
    expect(TestimonialsSchema.safeParse([t]).success).toBe(false);
  });
});
