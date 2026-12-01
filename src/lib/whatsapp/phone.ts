export class InvalidPhoneError extends Error {
  constructor(raw: string) {
    super(`Número de teléfono inválido para WhatsApp: "${raw}"`);
    this.name = 'InvalidPhoneError';
  }
}

/** E.164: hasta 15 dígitos, prefijo de país sin ceros iniciales. Mínimo práctico: 8. */
const E164_DIGITS = /^[1-9]\d{7,14}$/;

/**
 * Normaliza un teléfono al formato que exige `wa.me`: solo dígitos, con prefijo de país
 * y sin "+" ni "00". Lanza `InvalidPhoneError` si el resultado no es E.164 válido.
 */
export function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, '').replace(/^00/, '');
  if (!E164_DIGITS.test(digits)) throw new InvalidPhoneError(raw);
  return digits;
}

export function isValidPhone(raw: string): boolean {
  try {
    normalizePhone(raw);
    return true;
  } catch {
    return false;
  }
}
