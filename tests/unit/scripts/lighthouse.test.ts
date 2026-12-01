import { describe, expect, it } from 'vitest';
import { evaluateScores, LIGHTHOUSE_THRESHOLDS } from '../../../scripts/lighthouse';

describe('evaluateScores', () => {
  it('exige rendimiento ≥ 95 y 100 en accesibilidad, buenas prácticas y SEO', () => {
    expect(LIGHTHOUSE_THRESHOLDS).toEqual({
      performance: 95,
      accessibility: 100,
      'best-practices': 100,
      seo: 100,
    });
  });

  it('convierte las puntuaciones 0–1 de Lighthouse a 0–100 y detecta las que fallan', () => {
    const result = evaluateScores({
      performance: 0.97,
      accessibility: 0.98,
      'best-practices': 1,
      seo: 1,
    });
    expect(result.ok).toBe(false);
    expect(result.rows).toContainEqual({ category: 'performance', score: 97, min: 95, ok: true });
    expect(result.rows).toContainEqual({
      category: 'accessibility',
      score: 98,
      min: 100,
      ok: false,
    });
  });

  it('trata una categoría ausente o nula como 0', () => {
    expect(evaluateScores({ performance: null }).ok).toBe(false);
  });
});
