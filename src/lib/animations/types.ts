/// <reference types="gsap" />

type Target = gsap.TweenTarget;
type Vars = gsap.TweenVars;

/** Subconjunto de la API de timeline que usamos (permite inyectar un GSAP falso en tests). */
export interface TimelineLike {
  from(targets: Target, vars: Vars, position?: gsap.Position): TimelineLike;
  to(targets: Target, vars: Vars, position?: gsap.Position): TimelineLike;
  fromTo(targets: Target, fromVars: Vars, toVars: Vars, position?: gsap.Position): TimelineLike;
}

/** Subconjunto de GSAP que necesitan las animaciones de sección. */
export interface GsapLike {
  from(targets: Target, vars: Vars): unknown;
  to(targets: Target | object, vars: Vars): unknown;
  fromTo(targets: Target, fromVars: Vars, toVars: Vars): unknown;
  timeline(vars?: gsap.TimelineVars): TimelineLike;
}

/** GSAP con quickTo, para efectos que siguen al cursor. */
export interface GsapPointer {
  quickTo(target: Element, property: string, vars?: gsap.TweenVars): (value: number) => void;
}

/** GSAP completo que necesita el registro (plugins, contextos y matchMedia). */
export interface GsapFull extends GsapLike, GsapPointer {
  registerPlugin(...plugins: object[]): void;
  context(fn: () => void, scope?: Element | Document): { revert(): void };
  matchMedia(): {
    add(conditions: string, fn: () => void | (() => void)): unknown;
    revert(): void;
  };
}
