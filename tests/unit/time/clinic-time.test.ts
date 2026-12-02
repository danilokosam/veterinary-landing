import { describe, expect, it } from 'vitest';
import { formatClinicTime, msUntilNextMinute } from '@/lib/time/clinic-time';

describe('formatClinicTime (reloj del nav: "Madrid · 16:28")', () => {
  it('muestra la hora local de la clínica en formato 24 h, no la del visitante', () => {
    // 2 de diciembre: Madrid está en UTC+1.
    expect(formatClinicTime(new Date('2026-12-02T15:28:00Z'), 'Europe/Madrid')).toBe('16:28');
    // 1 de julio: horario de verano, UTC+2.
    expect(formatClinicTime(new Date('2026-07-01T14:05:00Z'), 'Europe/Madrid')).toBe('16:05');
  });

  it('rellena con ceros y usa 00 a medianoche (no 24)', () => {
    expect(formatClinicTime(new Date('2026-12-01T23:03:00Z'), 'Europe/Madrid')).toBe('00:03');
  });
});

describe('msUntilNextMinute', () => {
  it('cuánto falta para el siguiente cambio de minuto (para refrescar el reloj a tiempo)', () => {
    expect(msUntilNextMinute(new Date('2026-12-02T15:28:45.500Z'))).toBe(14_500);
    expect(msUntilNextMinute(new Date('2026-12-02T15:28:00.000Z'))).toBe(60_000);
  });
});
