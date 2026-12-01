import { describe, expect, it } from 'vitest';
import { buildPageMeta } from '@/lib/seo/page-meta';

const base = {
  title: 'Clínica Veterinaria en Madrid | Citas por WhatsApp',
  description:
    'Consulta general, vacunación, urgencias y especialistas para tu mascota. Pide cita en segundos por WhatsApp.',
  path: '/',
  siteUrl: 'https://www.ejemplo-vet.com',
  siteName: 'Clínica Veterinaria Huella Viva',
  locale: 'es_ES',
  image: { src: '/og-image.png', alt: 'Perro feliz en la clínica', width: 1200, height: 630 },
};

describe('buildPageMeta', () => {
  it('genera la URL canónica absoluta', () => {
    expect(buildPageMeta(base).canonical).toBe('https://www.ejemplo-vet.com/');
    expect(buildPageMeta({ ...base, path: '/blog/vacunas' }).canonical).toBe(
      'https://www.ejemplo-vet.com/blog/vacunas',
    );
  });

  it('genera Open Graph completo con imagen absoluta', () => {
    expect(buildPageMeta(base).openGraph).toEqual({
      type: 'website',
      title: base.title,
      description: base.description,
      url: 'https://www.ejemplo-vet.com/',
      siteName: base.siteName,
      locale: 'es_ES',
      image: {
        url: 'https://www.ejemplo-vet.com/og-image.png',
        secureUrl: 'https://www.ejemplo-vet.com/og-image.png',
        type: 'image/png',
        alt: base.image.alt,
        width: 1200,
        height: 630,
      },
    });
  });

  it('genera Twitter Card summary_large_image', () => {
    expect(buildPageMeta(base).twitter).toEqual({
      card: 'summary_large_image',
      title: base.title,
      description: base.description,
      image: 'https://www.ejemplo-vet.com/og-image.png',
      imageAlt: base.image.alt,
    });
  });

  it('aplica el presupuesto SEO: título ≤ 60 y descripción de 70–160 caracteres', () => {
    expect(() => buildPageMeta({ ...base, title: 'x'.repeat(61) })).toThrow(/title/);
    expect(() => buildPageMeta({ ...base, description: 'Muy corta' })).toThrow(/description/);
    expect(() => buildPageMeta({ ...base, description: 'x'.repeat(161) })).toThrow(/description/);
  });

  it('exige un path que empiece por "/"', () => {
    expect(() => buildPageMeta({ ...base, path: 'blog' })).toThrow(/path/);
  });

  it('deduce el tipo MIME de la imagen OG (WhatsApp/Facebook lo usan para previsualizar)', () => {
    const jpg = buildPageMeta({ ...base, image: { ...base.image, src: '/og.jpg' } });
    expect(jpg.openGraph.image.type).toBe('image/jpeg');
    const webp = buildPageMeta({ ...base, image: { ...base.image, src: '/og.webp' } });
    expect(webp.openGraph.image.type).toBe('image/webp');
  });
});
