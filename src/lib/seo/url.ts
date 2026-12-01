/** Resuelve una ruta contra la URL del sitio. Lanza si `siteUrl` no es absoluta (http/https). */
export function absoluteUrl(path: string, siteUrl: string): string {
  const base = new URL(siteUrl); // lanza TypeError si no es absoluta
  if (!/^https?:$/.test(base.protocol)) throw new TypeError(`siteUrl no es http(s): ${siteUrl}`);
  return new URL(path, base).href;
}
