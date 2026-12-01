import type { ImageMetadata } from 'astro';

/**
 * Registro de imágenes: clave (nombre de archivo sin extensión) → ImageMetadata.
 * Los datos de `src/data/` referencian imágenes por clave; aquí se resuelven en build.
 */
const modules = import.meta.glob<{ default: ImageMetadata }>('./*.{jpg,jpeg,png}', {
  eager: true,
});

export const images: Readonly<Record<string, ImageMetadata>> = Object.fromEntries(
  Object.entries(modules).map(([path, module]) => [
    path.replace(/^\.\/(.+)\.\w+$/, '$1'),
    module.default,
  ]),
);

export function resolveImage(key: string): ImageMetadata {
  const image = images[key];
  if (!image) throw new Error(`Imagen no encontrada en el registro: "${key}"`);
  return image;
}
