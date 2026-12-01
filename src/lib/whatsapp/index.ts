import { buildWhatsAppMessage, type MessageOptions } from './message';
import { ContactFormSchema, type ContactFormData, type ContactFormField } from './schema';
import { buildWhatsAppUrl } from './url';

export * from './message';
export * from './phone';
export * from './sanitize';
export * from './schema';
export * from './url';

export type FieldErrors = Partial<Record<ContactFormField, string>>;

export type WhatsAppLinkResult =
  | { ok: true; url: string; message: string; data: ContactFormData }
  | { ok: false; errors: FieldErrors };

export interface WhatsAppLinkOptions extends MessageOptions {
  phone: string;
}

/**
 * Punto de entrada del flujo de conversión: valida la entrada (desconocida) del
 * formulario y devuelve la URL de WhatsApp o los errores por campo. Nunca lanza
 * por datos del usuario.
 */
export function createWhatsAppLink(
  input: unknown,
  options: WhatsAppLinkOptions,
): WhatsAppLinkResult {
  const result = ContactFormSchema.safeParse(input);

  if (!result.success) {
    const errors: FieldErrors = {};
    for (const issue of result.error.issues) {
      const field = issue.path[0] as ContactFormField | undefined;
      if (field && !errors[field]) errors[field] = issue.message;
    }
    // Entrada que ni siquiera es un objeto: lo atribuimos al primer campo.
    if (Object.keys(errors).length === 0) errors.ownerName = 'Revisa los datos del formulario.';
    return { ok: false, errors };
  }

  const message = buildWhatsAppMessage(result.data, { clinicName: options.clinicName });
  return { ok: true, url: buildWhatsAppUrl(options.phone, message), message, data: result.data };
}
export * from './open';
