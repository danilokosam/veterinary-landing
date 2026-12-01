import { describe, expect, it } from 'vitest';
import { InvalidPhoneError, isValidPhone, normalizePhone } from '@/lib/whatsapp/phone';

describe('normalizePhone', () => {
  it.each([
    ['+34 600 00 00 00', '34600000000'],
    ['0034 600-000-000', '34600000000'],
    ['(+57) 300 123 4567', '573001234567'],
    ['+1 (415) 555-0100', '14155550100'],
    ['34600000000', '34600000000'],
  ])('normaliza %s → %s (formato internacional sin "+", el que exige wa.me)', (raw, expected) => {
    expect(normalizePhone(raw)).toBe(expected);
  });

  it.each([
    ['', 'vacío'],
    ['abc', 'sin dígitos'],
    ['1234567', 'menos de 8 dígitos'],
    ['1234567890123456', 'más de 15 dígitos (límite E.164)'],
    ['0600000000', 'empieza por 0 tras limpiar (prefijo de país inválido)'],
  ])('lanza InvalidPhoneError con "%s" (%s)', (raw) => {
    expect(() => normalizePhone(raw)).toThrow(InvalidPhoneError);
  });
});

describe('isValidPhone', () => {
  it('devuelve true/false sin lanzar', () => {
    expect(isValidPhone('+34 600 000 000')).toBe(true);
    expect(isValidPhone('123')).toBe(false);
  });
});
