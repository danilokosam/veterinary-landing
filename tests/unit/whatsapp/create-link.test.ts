import { describe, expect, it } from 'vitest';
import { createWhatsAppLink } from '@/lib/whatsapp';

const options = { phone: '+34 600 000 000', clinicName: 'Clínica Huella Viva' };
const valid = {
  ownerName: ' María López ',
  petName: 'Luna',
  petType: 'gato',
  reason: 'No quiere comer desde ayer',
  urgency: 'urgente',
  preferredTime: 'cualquiera',
};

describe('createWhatsAppLink', () => {
  it('devuelve la URL y el mensaje cuando el formulario es válido', () => {
    const result = createWhatsAppLink(valid, options);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const url = new URL(result.url);
    expect(url.origin + url.pathname).toBe('https://wa.me/34600000000');
    expect(url.searchParams.get('text')).toBe(result.message);
    expect(result.message).toContain('*Dueño/a:* María López');
    expect(result.message).toContain('*Mascota:* Luna (Gato)');
  });

  it('devuelve errores por campo (primer mensaje de cada uno) cuando es inválido', () => {
    const result = createWhatsAppLink({ ...valid, ownerName: '', reason: 'x' }, options);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(Object.keys(result.errors).sort()).toEqual(['ownerName', 'reason']);
    expect(typeof result.errors.ownerName).toBe('string');
  });

  it.each([null, undefined, 42, 'texto', []])('no lanza con entradas basura (%s)', (input) => {
    const result = createWhatsAppLink(input, options);
    expect(result.ok).toBe(false);
  });
});
