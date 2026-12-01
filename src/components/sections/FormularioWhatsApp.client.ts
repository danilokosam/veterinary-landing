import {
  createWhatsAppLink,
  openWhatsApp,
  type ContactFormField,
  type FieldErrors,
} from '@/lib/whatsapp';

/**
 * Controlador DOM del formulario de cita. Toda la lógica de negocio (validación, mensaje,
 * URL) vive en `@/lib/whatsapp` y está cubierta por tests unitarios; aquí solo se pinta.
 */
const FIELDS: readonly ContactFormField[] = [
  'ownerName',
  'petName',
  'petType',
  'preferredTime',
  'reason',
  'urgency',
];

const submittedForms = new WeakSet<HTMLFormElement>();

const readForm = (form: HTMLFormElement): Record<string, FormDataEntryValue> =>
  Object.fromEntries(new FormData(form));

const optionsOf = (form: HTMLFormElement) => ({
  phone: form.dataset['phone'] ?? '',
  clinicName: form.dataset['clinicName'] ?? '',
});

const controlsOf = (form: HTMLFormElement, field: ContactFormField) => [
  ...form.querySelectorAll<HTMLInputElement>(`[name="${field}"]`),
];

function renderErrors(form: HTMLFormElement, errors: FieldErrors): void {
  for (const field of FIELDS) {
    const message = errors[field] ?? '';
    const slot = form.querySelector<HTMLElement>(`[data-field-error="${field}"]`);
    if (slot) slot.textContent = message;
    for (const control of controlsOf(form, field)) {
      control.setAttribute('aria-invalid', String(Boolean(message)));
    }
  }
}

function toggle(form: HTMLFormElement, selector: string, visible: boolean): void {
  const element = form.querySelector<HTMLElement>(selector);
  if (element) element.hidden = !visible;
}

export function handleSubmit(form: HTMLFormElement): void {
  submittedForms.add(form);
  const result = createWhatsAppLink(readForm(form), optionsOf(form));

  if (!result.ok) {
    renderErrors(form, result.errors);
    toggle(form, '[data-form-success]', false);
    toggle(form, '[data-form-error-summary]', true);
    const firstInvalid = FIELDS.find((field) => result.errors[field]);
    if (firstInvalid) controlsOf(form, firstInvalid)[0]?.focus();
    return;
  }

  renderErrors(form, {});
  toggle(form, '[data-form-error-summary]', false);
  const fallback = form.querySelector<HTMLAnchorElement>('[data-form-fallback]');
  if (fallback) fallback.href = result.url;
  toggle(form, '[data-form-success]', true);

  // Dentro de la ventana de activación del gesto del usuario: no lo bloquea el navegador.
  openWhatsApp(result.url);
}

/** Tras el primer envío, los errores se actualizan en vivo mientras el usuario corrige. */
export function revalidate(form: HTMLFormElement): void {
  if (!submittedForms.has(form)) return;
  const result = createWhatsAppLink(readForm(form), optionsOf(form));
  renderErrors(form, result.ok ? {} : result.errors);
  toggle(form, '[data-form-error-summary]', !result.ok);
}
