import { describe, expect, it } from 'vitest';
import { sanitizeText } from '@/lib/whatsapp/sanitize';

describe('sanitizeText', () => {
  it('recorta espacios al inicio y al final', () => {
    expect(sanitizeText('   Luna  ')).toBe('Luna');
  });

  it('colapsa espacios, tabulaciones y saltos de línea internos en un solo espacio', () => {
    expect(sanitizeText('Tos\n\nseca  y\t\tfiebre')).toBe('Tos seca y fiebre');
  });

  it('elimina caracteres de control', () => {
    expect(sanitizeText('Lu\u0000na\u0007\u007F\u009F')).toBe('Luna');
  });

  it('elimina caracteres invisibles y de control bidireccional (anti-spoofing)', () => {
    expect(sanitizeText('\u200BMax\u202E\u2066\uFEFF')).toBe('Max');
  });

  it('normaliza a NFC para comparar y medir longitudes de forma consistente', () => {
    const decomposed = 'Pen\u0303a'; // "n" + tilde combinable
    expect(sanitizeText(decomposed)).toBe('Peña');
    expect(sanitizeText(decomposed)).toHaveLength(4);
  });

  it('conserva acentos, eñes, signos de puntuación y emojis', () => {
    expect(sanitizeText('¿Vacunación de Ñandú? 🐾 ¡Sí!')).toBe('¿Vacunación de Ñandú? 🐾 ¡Sí!');
  });

  it('devuelve cadena vacía si solo hay espacios o caracteres invisibles', () => {
    expect(sanitizeText(' \n\t\u200B ')).toBe('');
  });
});
