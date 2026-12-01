import { describe, expect, it } from 'vitest';
import { z } from 'zod';

/**
 * Test de humo del Milestone 1: confirma que Vitest, TypeScript estricto y Zod
 * funcionan en el pipeline. Se reemplaza por tests de dominio en el Milestone 2.
 */
describe('toolchain', () => {
  it('ejecuta Zod con inferencia de tipos estricta', () => {
    const Schema = z.object({ name: z.string().trim().min(1) });
    expect(Schema.parse({ name: '  Luna ' })).toEqual({ name: 'Luna' });
    expect(Schema.safeParse({ name: '' }).success).toBe(false);
  });
});
