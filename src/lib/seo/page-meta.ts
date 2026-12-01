import { z } from 'zod';
import { absoluteUrl } from './url';

export const PageMetaInputSchema = z.object({
  title: z.string().trim().min(10).max(60),
  description: z.string().trim().min(70).max(160),
  path: z.string().startsWith('/'),
  siteUrl: z.url({ protocol: /^https?$/ }),
  siteName: z.string().trim().min(1),
  locale: z.string().regex(/^[a-z]{2}_[A-Z]{2}$/),
  image: z.object({
    src: z.string().startsWith('/'),
    alt: z.string().trim().min(1),
    width: z.number().int().positive(),
    height: z.number().int().positive(),
  }),
});

const MIME_BY_EXTENSION: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  avif: 'image/avif',
};

const mimeOf = (src: string) =>
  MIME_BY_EXTENSION[src.split('.').pop()?.toLowerCase() ?? ''] ?? 'image/png';

export type PageMetaInput = z.input<typeof PageMetaInputSchema>;

export interface PageMeta {
  title: string;
  description: string;
  canonical: string;
  openGraph: {
    type: 'website';
    title: string;
    description: string;
    url: string;
    siteName: string;
    locale: string;
    image: {
      url: string;
      secureUrl: string;
      type: string;
      alt: string;
      width: number;
      height: number;
    };
  };
  twitter: {
    card: 'summary_large_image';
    title: string;
    description: string;
    image: string;
    imageAlt: string;
  };
}

/** Metadatos de página (canonical, Open Graph, Twitter) con el presupuesto SEO validado. */
export function buildPageMeta(input: PageMetaInput): PageMeta {
  const parsed = PageMetaInputSchema.safeParse(input);
  if (!parsed.success)
    throw new Error(`Metadatos SEO inválidos:\n${z.prettifyError(parsed.error)}`);

  const { title, description, path, siteUrl, siteName, locale, image } = parsed.data;
  const canonical = absoluteUrl(path, siteUrl);
  const imageUrl = absoluteUrl(image.src, siteUrl);

  return {
    title,
    description,
    canonical,
    openGraph: {
      type: 'website',
      title,
      description,
      url: canonical,
      siteName,
      locale,
      image: {
        url: imageUrl,
        secureUrl: imageUrl,
        type: mimeOf(image.src),
        alt: image.alt,
        width: image.width,
        height: image.height,
      },
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      image: imageUrl,
      imageAlt: image.alt,
    },
  };
}
