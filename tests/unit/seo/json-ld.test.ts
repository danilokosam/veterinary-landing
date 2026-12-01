import { describe, expect, it } from 'vitest';
import { clinic } from '@/data/clinic';
import { buildVeterinaryCareJsonLd, serializeJsonLd } from '@/lib/seo/json-ld';

const siteUrl = 'https://www.ejemplo-vet.com';
const jsonLd = buildVeterinaryCareJsonLd(clinic, { siteUrl, imagePath: '/og-image.png' });

describe('buildVeterinaryCareJsonLd', () => {
  it('declara un VeterinaryCare de schema.org con identidad y contacto', () => {
    expect(jsonLd).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'VeterinaryCare',
      '@id': `${siteUrl}/#clinic`,
      name: clinic.name,
      url: `${siteUrl}/`,
      telephone: clinic.phone,
      email: clinic.email,
      priceRange: clinic.priceRange,
      image: `${siteUrl}/og-image.png`,
    });
  });

  it('incluye la dirección postal y las coordenadas', () => {
    expect(jsonLd.address).toEqual({
      '@type': 'PostalAddress',
      streetAddress: clinic.address.street,
      addressLocality: clinic.address.locality,
      addressRegion: clinic.address.region,
      postalCode: clinic.address.postalCode,
      addressCountry: clinic.address.country,
    });
    expect(jsonLd.geo).toEqual({ '@type': 'GeoCoordinates', ...clinic.geo });
  });

  it('mapea los horarios a OpeningHoursSpecification con días de schema.org', () => {
    expect(jsonLd.openingHoursSpecification).toHaveLength(clinic.openingHours.length);
    const first = jsonLd.openingHoursSpecification[0];
    const source = clinic.openingHours[0];
    expect(first).toEqual({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: source?.days.map((day) => `https://schema.org/${day}`),
      opens: source?.opens,
      closes: source?.closes,
    });
  });

  it('enlaza las redes sociales en sameAs y declara el área de servicio', () => {
    expect(jsonLd.sameAs).toEqual(clinic.social.map((s) => s.url));
    expect(jsonLd.areaServed).toEqual(clinic.areaServed.map((name) => ({ '@type': 'City', name })));
  });

  it('declara el canal de WhatsApp como ContactPoint', () => {
    expect(jsonLd.contactPoint).toEqual([
      expect.objectContaining({
        '@type': 'ContactPoint',
        contactType: 'customer service',
        url: `https://wa.me/${clinic.whatsapp}`,
        availableLanguage: ['es'],
      }),
    ]);
  });

  it('rechaza una URL de sitio no absoluta', () => {
    expect(() =>
      buildVeterinaryCareJsonLd(clinic, { siteUrl: '/relativa', imagePath: '/x.png' }),
    ).toThrow();
  });
});

describe('serializeJsonLd', () => {
  it('es JSON válido que se puede volver a parsear', () => {
    expect(JSON.parse(serializeJsonLd(jsonLd))).toEqual(jsonLd);
  });

  it('escapa "<" para que nunca pueda cerrar el <script> (anti-XSS)', () => {
    const output = serializeJsonLd({ name: '</script><script>alert(1)</script>' });
    expect(output).not.toContain('<');
    expect(JSON.parse(output)).toEqual({ name: '</script><script>alert(1)</script>' });
  });
});
