/**
 * Reloj de la clínica para el nav ("Madrid · 16:28"). Funciones puras: la hora se calcula en la
 * zona horaria de la clínica (`clinic.timeZone`), no en la del visitante.
 */
export function formatClinicTime(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('es-ES', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(date);
}

/** Milisegundos hasta el próximo cambio de minuto: el reloj se refresca justo a tiempo. */
export function msUntilNextMinute(date: Date): number {
  return 60_000 - (date.getTime() % 60_000);
}
