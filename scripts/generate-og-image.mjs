// Genera public/og-image.png (1200×630) con la paleta de marca.
// Uso: npm run og:image   — volver a ejecutar si cambian el nombre o el tagline de la clínica.
// Imagen provisional tipográfica: en el Milestone 3 puede sustituirse por una con fotografía.
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const OUT = fileURLToPath(new URL('../public/og-image.png', import.meta.url));

const brand = {
  pine950: '#0b1f1c',
  pine800: '#16443c',
  pine200: '#cfe3dc',
  coral500: '#f2704f',
  cream50: '#fbf8f3',
};

const escapeXml = (value) => value.replace(/[<>&'"]/g, (char) => `&#${char.charCodeAt(0)};`);

// Datos duplicados a propósito de src/data/clinic.ts para no compilar TS desde el script.
const name = 'Clínica Veterinaria Huella Viva';
const tagline = 'Pide cita para tu mascota en segundos por WhatsApp';
const location = 'Madrid · Urgencias 24 h';

const paw = (x, y, scale, opacity) => `
  <g transform="translate(${x} ${y}) scale(${scale})" fill="${brand.coral500}" opacity="${opacity}">
    <ellipse cx="0" cy="18" rx="22" ry="18"/>
    <circle cx="-28" cy="-10" r="10"/><circle cx="-10" cy="-28" r="10"/>
    <circle cx="10" cy="-28" r="10"/><circle cx="28" cy="-10" r="10"/>
  </g>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="glow" cx="78%" cy="30%" r="70%">
      <stop offset="0" stop-color="${brand.pine800}"/>
      <stop offset="1" stop-color="${brand.pine950}"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#glow)"/>
  ${paw(960, 250, 3.2, 0.95)}
  ${paw(1100, 470, 1.4, 0.35)}
  ${paw(820, 500, 1, 0.25)}
  <rect x="80" y="96" width="72" height="8" rx="4" fill="${brand.coral500}"/>
  <text x="80" y="200" font-family="Georgia, 'Times New Roman', serif" font-size="64" font-weight="700" fill="${brand.cream50}">
    <tspan x="80" dy="0">Clínica Veterinaria</tspan>
    <tspan x="80" dy="76">Huella Viva</tspan>
  </text>
  <text x="80" y="390" font-family="'Segoe UI', Arial, sans-serif" font-size="32" fill="${brand.pine200}">${escapeXml(tagline)}</text>
  <rect x="80" y="450" width="330" height="64" rx="32" fill="${brand.coral500}"/>
  <text x="245" y="492" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-size="26" font-weight="700" fill="${brand.pine950}">Pedir cita</text>
  <text x="80" y="580" font-family="'Segoe UI', Arial, sans-serif" font-size="24" fill="${brand.pine200}" opacity="0.8">${escapeXml(location)}</text>
  <title>${escapeXml(name)}</title>
</svg>`;

const info = await sharp(Buffer.from(svg))
  .png({ compressionLevel: 9, palette: true, quality: 90 })
  .toFile(OUT);

console.log(`og-image.png → ${info.width}×${info.height}, ${(info.size / 1024).toFixed(1)} KB`);
