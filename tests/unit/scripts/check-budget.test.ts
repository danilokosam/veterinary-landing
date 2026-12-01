import { describe, expect, it } from 'vitest';
import {
  BUDGET,
  collectStaticGraph,
  evaluateBudget,
  extractModuleScripts,
  staticImportsOf,
} from '../../../scripts/check-budget';

describe('extractModuleScripts', () => {
  it('separa scripts módulo inline y externos, e ignora JSON-LD', () => {
    const html = `
      <script type="application/ld+json">{"a":1}</script>
      <script type="module" src="/_astro/a.js"></script>
      <script type="module">console.log(1)</script>
      <script type="module">console.log(2)</script>`;
    expect(extractModuleScripts(html)).toEqual({
      external: ['/_astro/a.js'],
      inline: ['console.log(1)', 'console.log(2)'],
    });
  });
});

describe('staticImportsOf', () => {
  it('detecta imports estáticos minificados y no los dinámicos', () => {
    const js =
      'import{a as e}from"./preload-helper.js";import"./side.js";const t=()=>import("./boot.js");';
    expect(staticImportsOf(js)).toEqual(['./preload-helper.js', './side.js']);
  });
});

describe('collectStaticGraph', () => {
  it('sigue los imports estáticos de forma transitiva y sin ciclos', () => {
    const files: Record<string, string> = {
      'a.js': 'import"./b.js";import("./lazy.js")',
      'b.js': 'import{x}from"./c.js";',
      'c.js': 'import"./a.js";',
      'lazy.js': '',
    };
    const graph = collectStaticGraph(['a.js'], (name) => files[name] ?? '');
    expect([...graph].sort()).toEqual(['a.js', 'b.js', 'c.js']);
  });
});

describe('evaluateBudget', () => {
  it('marca cada métrica y el resultado global', () => {
    const result = evaluateBudget(
      { initialJs: 2_000, totalJs: 70_000, css: 7_000, heroImage: 40_000 },
      BUDGET,
    );
    expect(result.ok).toBe(false);
    expect(result.rows.find((r) => r.metric === 'totalJs')?.ok).toBe(false);
    expect(result.rows.find((r) => r.metric === 'initialJs')?.ok).toBe(true);
  });

  it('refleja el presupuesto documentado en CLAUDE.md §10', () => {
    expect(BUDGET).toEqual({
      initialJs: 15 * 1024,
      totalJs: 60 * 1024,
      css: 20 * 1024,
      heroImage: 120 * 1024,
    });
  });
});
