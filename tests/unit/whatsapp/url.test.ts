import { describe, expect, it } from 'vitest';
import { InvalidPhoneError } from '@/lib/whatsapp/phone';
import { buildWhatsAppUrl } from '@/lib/whatsapp/url';

describe('buildWhatsAppUrl', () => {
  it('usa el dominio oficial wa.me con el número normalizado', () => {
    expect(buildWhatsAppUrl('+34 600 000 000')).toBe('https://wa.me/34600000000');
  });

  it('codifica el mensaje con encodeURIComponent en el parámetro text', () => {
    const url = buildWhatsAppUrl('34600000000', 'Hola & adiós #1?\n¿Cita? 🐾');
    expect(url).toBe(
      `https://wa.me/34600000000?text=${encodeURIComponent('Hola & adiós #1?\n¿Cita? 🐾')}`,
    );
    expect(url).toContain('%0A');
    const query = url.split('?text=')[1] ?? '';
    expect(query).not.toMatch(/[\s&#?]/);
  });

  it('permite recuperar el mensaje exacto al decodificar (ida y vuelta)', () => {
    const message = '*Motivo:* tos + fiebre 50% & vómitos\nGracias';
    const url = new URL(buildWhatsAppUrl('34600000000', message));
    expect(url.searchParams.get('text')).toBe(message);
    expect([...url.searchParams.keys()]).toEqual(['text']);
  });

  it('omite el parámetro text si el mensaje está vacío', () => {
    expect(buildWhatsAppUrl('34600000000', '   ')).toBe('https://wa.me/34600000000');
  });

  it('rechaza números inválidos', () => {
    expect(() => buildWhatsAppUrl('123')).toThrow(InvalidPhoneError);
  });
});
