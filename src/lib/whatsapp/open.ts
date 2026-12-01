import { WHATSAPP_BASE_URL } from './url';

export type OpenMode = 'new-tab' | 'same-tab';

/**
 * Abre WhatsApp de forma segura. Debe llamarse de forma SÍNCRONA dentro del handler del
 * evento del usuario (submit/click) para que los navegadores móviles no lo bloqueen.
 *
 * - No se pasa `noopener` en `features` porque entonces `window.open` devuelve siempre
 *   `null` y no se podría detectar el bloqueo; en su lugar se anula `opener` a mano.
 * - Si la pestaña se bloquea, se navega en la misma (fallback fiable en móvil).
 * - Solo acepta URLs `https://wa.me/`: nunca abre destinos arbitrarios.
 */
export function openWhatsApp(url: string, win: Window = window): OpenMode {
  if (!url.startsWith(`${WHATSAPP_BASE_URL}/`)) {
    throw new Error(`URL de WhatsApp no permitida: ${url}`);
  }
  const tab = win.open(url, '_blank');
  if (tab) {
    tab.opener = null;
    return 'new-tab';
  }
  win.location.href = url;
  return 'same-tab';
}
