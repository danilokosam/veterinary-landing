/**
 * Nav que cambia de color según la sección que tiene debajo (CLAUDE.md §7, Componentes).
 *
 * Cada sección declara su tono con `data-nav-theme` ("dark" | "coral" | "light"). Un único
 * IntersectionObserver reduce el viewport a una línea de 1 px a media altura del nav: la sección
 * que cruza esa línea es la que está "debajo" y su tono se copia en el `data-nav-theme` del nav.
 * El CSS (variantes `group-data-[nav-theme=…]` de Tailwind) hace el resto, con transición.
 *
 * Sin escuchar `scroll` ni medir en cada frame: cero coste mientras no se cruza un borde.
 */
export const NAV_THEMES = ['dark', 'coral', 'light'] as const;
export type NavTheme = (typeof NAV_THEMES)[number];

/** Tono del HTML estático: el del hero. */
export const DEFAULT_NAV_THEME: NavTheme = 'dark';

export const isNavTheme = (value: unknown): value is NavTheme =>
  typeof value === 'string' && (NAV_THEMES as readonly string[]).includes(value);

/** rootMargin que deja solo una franja de 1 px situada a `probeY` px del borde superior. */
export function probeRootMargin(probeY: number, viewportHeight: number): string {
  const top = Math.max(0, Math.round(probeY));
  const bottom = Math.max(0, Math.round(viewportHeight) - top - 1);
  return `-${top}px 0px -${bottom}px 0px`;
}

/** Empieza a sincronizar el tono de `nav`. Devuelve la función que lo detiene. */
export function watchNavTheme(doc: Document, win: Window, nav: HTMLElement): () => void {
  // Se lee de la ventana inyectada (testeable con un observer falso); puede no existir.
  const Observer = (win as Window & { IntersectionObserver?: typeof IntersectionObserver })
    .IntersectionObserver;
  if (typeof Observer !== 'function') return () => {};

  const sections = [...doc.querySelectorAll<HTMLElement>('[data-nav-theme]')].filter(
    (el) => el !== nav,
  );

  const onEntries = (entries: IntersectionObserverEntry[]) => {
    for (const entry of entries) {
      const theme = (entry.target as HTMLElement).dataset['navTheme'];
      if (entry.isIntersecting && isNavTheme(theme)) nav.dataset['navTheme'] = theme;
    }
  };

  let observer: IntersectionObserver | undefined;
  const connect = () => {
    observer?.disconnect();
    observer = new Observer(onEntries, {
      rootMargin: probeRootMargin(nav.offsetHeight / 2, win.innerHeight),
    });
    for (const section of sections) observer.observe(section);
  };

  connect();
  win.addEventListener('resize', connect, { passive: true });
  return () => {
    win.removeEventListener('resize', connect);
    observer?.disconnect();
  };
}
