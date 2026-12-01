import { vi } from 'vitest';

/** GSAP falso que registra cada tween para inspeccionar la coreografía sin navegador. */
export interface Call {
  method: string;
  targets: Element[];
  vars: Record<string, unknown>;
  fromVars?: Record<string, unknown>;
}

const toElements = (targets: unknown): Element[] => {
  if (targets instanceof Element) return [targets];
  if (targets && typeof targets === 'object' && 'length' in targets) {
    return Array.from(targets as ArrayLike<Element>);
  }
  return [];
};

export function createFakeGsap() {
  const calls: Call[] = [];
  const record = (method: string) =>
    function (this: unknown, targets: unknown, a: Record<string, unknown>, b?: unknown) {
      const isFromTo = method.endsWith('fromTo');
      calls.push({
        method,
        targets: toElements(targets),
        vars: (isFromTo ? b : a) as Record<string, unknown>,
        ...(isFromTo ? { fromVars: a } : {}),
      });
      return this;
    };

  const timeline = {
    from: record('tl.from'),
    fromTo: record('tl.fromTo'),
    to: record('tl.to'),
  };

  const quickTos: {
    target: Element;
    prop: string;
    vars: Record<string, unknown>;
    set: ReturnType<typeof vi.fn>;
  }[] = [];
  const mmCallbacks: { conditions: unknown; fn: () => unknown }[] = [];
  const revert = vi.fn();

  const gsap = {
    from: record('from'),
    fromTo: record('fromTo'),
    to: record('to'),
    timeline: (vars: Record<string, unknown> = {}) => {
      calls.push({ method: 'timeline', targets: [], vars });
      return timeline;
    },
    registerPlugin: vi.fn(),
    quickTo: vi.fn((target: Element, prop: string, vars: Record<string, unknown> = {}) => {
      const set = vi.fn();
      quickTos.push({ target, prop, vars, set });
      return set;
    }),
    context: vi.fn((fn: () => void) => {
      fn();
      return { revert: vi.fn() };
    }),
    matchMedia: vi.fn(() => ({
      add: (conditions: unknown, fn: () => unknown) => mmCallbacks.push({ conditions, fn }),
      revert,
    })),
  };

  return { gsap, calls, mmCallbacks, revert, quickTos };
}

/** Hace que `getBoundingClientRect().top` devuelva un valor fijo para todos los elementos. */
export function stubRectTop(top: number) {
  return vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({
    top,
    bottom: top + 100,
    left: 0,
    right: 100,
    width: 100,
    height: 100,
    x: 0,
    y: top,
    toJSON: () => ({}),
  } as DOMRect);
}
