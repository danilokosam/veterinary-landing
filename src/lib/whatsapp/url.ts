import { normalizePhone } from './phone';

export const WHATSAPP_BASE_URL = 'https://wa.me';

/** Construye el enlace oficial `https://wa.me/<número>?text=<mensaje codificado>`. */
export function buildWhatsAppUrl(phone: string, message?: string): string {
  const base = `${WHATSAPP_BASE_URL}/${normalizePhone(phone)}`;
  const text = message?.trim();
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}
