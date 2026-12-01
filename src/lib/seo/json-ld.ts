import type { Clinic } from '@/data/schemas';
import { buildWhatsAppUrl } from '@/lib/whatsapp/url';
import { absoluteUrl } from './url';

export interface JsonLdOptions {
  siteUrl: string;
  /** Ruta de la imagen representativa (p. ej. la imagen Open Graph). */
  imagePath: string;
}

export interface VeterinaryCareJsonLd {
  '@context': 'https://schema.org';
  '@type': 'VeterinaryCare';
  '@id': string;
  name: string;
  description: string;
  url: string;
  image: string;
  telephone: string;
  email: string;
  priceRange: string;
  foundingDate: string;
  address: {
    '@type': 'PostalAddress';
    streetAddress: string;
    addressLocality: string;
    addressRegion: string;
    postalCode: string;
    addressCountry: string;
  };
  geo: { '@type': 'GeoCoordinates'; latitude: number; longitude: number };
  hasMap: string;
  openingHoursSpecification: {
    '@type': 'OpeningHoursSpecification';
    dayOfWeek: string[];
    opens: string;
    closes: string;
  }[];
  areaServed: { '@type': 'City'; name: string }[];
  sameAs: string[];
  contactPoint: {
    '@type': 'ContactPoint';
    contactType: 'customer service';
    telephone: string;
    url: string;
    availableLanguage: string[];
    hoursAvailable?: { '@type': 'OpeningHoursSpecification'; opens: string; closes: string };
  }[];
}

/** JSON-LD `VeterinaryCare` (subtipo de LocalBusiness) generado desde los datos de la clínica. */
export function buildVeterinaryCareJsonLd(
  clinic: Clinic,
  options: JsonLdOptions,
): VeterinaryCareJsonLd {
  const url = absoluteUrl('/', options.siteUrl);

  return {
    '@context': 'https://schema.org',
    '@type': 'VeterinaryCare',
    '@id': `${url}#clinic`,
    name: clinic.name,
    description: clinic.description,
    url,
    image: absoluteUrl(options.imagePath, options.siteUrl),
    telephone: clinic.phone,
    email: clinic.email,
    priceRange: clinic.priceRange,
    foundingDate: String(clinic.foundedYear),
    address: {
      '@type': 'PostalAddress',
      streetAddress: clinic.address.street,
      addressLocality: clinic.address.locality,
      addressRegion: clinic.address.region,
      postalCode: clinic.address.postalCode,
      addressCountry: clinic.address.country,
    },
    geo: { '@type': 'GeoCoordinates', ...clinic.geo },
    hasMap: clinic.mapsUrl,
    openingHoursSpecification: clinic.openingHours.map((hours) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: hours.days.map((day) => `https://schema.org/${day}`),
      opens: hours.opens,
      closes: hours.closes,
    })),
    areaServed: clinic.areaServed.map((name) => ({ '@type': 'City', name })),
    sameAs: clinic.social.map((profile) => profile.url),
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'customer service',
        telephone: clinic.phone,
        url: buildWhatsAppUrl(clinic.whatsapp),
        availableLanguage: ['es'],
        ...(clinic.emergency24h && {
          hoursAvailable: { '@type': 'OpeningHoursSpecification', opens: '00:00', closes: '23:59' },
        }),
      },
    ],
  };
}

/**
 * Serializa JSON-LD para incrustarlo en `<script type="application/ld+json">`.
 * Escapa `<`, `>`, `&`, U+2028 y U+2029 como secuencias Unicode de JSON, de modo que el
 * contenido nunca pueda cerrar la etiqueta y el resultado sigue siendo JSON equivalente.
 */
const LINE_SEPARATORS = String.fromCharCode(0x2028, 0x2029);
const UNSAFE_IN_SCRIPT = new RegExp(`[<>&${LINE_SEPARATORS}]`, 'g');
const BACKSLASH = String.fromCharCode(92);
const toUnicodeEscape = (char: string): string =>
  `${BACKSLASH}u${char.charCodeAt(0).toString(16).padStart(4, '0')}`;

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(UNSAFE_IN_SCRIPT, toUnicodeEscape);
}
