import { formatClinicTime, msUntilNextMinute } from '@/lib/time/clinic-time';

/**
 * Reloj del nav ("Madrid · 16:28"). Pinta la hora de la clínica (zona de `data-tz`) y la
 * refresca justo al cambiar de minuto: un temporizador por minuto, sin trabajo entre medias.
 * Si la zona no es válida, deja el texto del HTML. Devuelve la función que lo detiene.
 */
export function startClinicClock(el: HTMLTimeElement, win: Window): () => void {
  const timeZone = el.dataset['tz'] ?? '';
  let timer: number | undefined;

  const tick = () => {
    const now = new Date();
    try {
      el.textContent = formatClinicTime(now, timeZone);
    } catch {
      return; // zona inválida: se queda el texto estático
    }
    el.dateTime = now.toISOString();
    timer = win.setTimeout(tick, msUntilNextMinute(now));
  };

  tick();
  return () => win.clearTimeout(timer);
}
