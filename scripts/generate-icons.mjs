// Genera los iconos PNG y el web manifest a partir del logo (huella coral sobre pino).
// Uso: npm run icons — volver a ejecutar si cambia el logo o el nombre de la clínica.
//
// Por qué PNG: WhatsApp, Facebook, iOS (apple-touch-icon) y Android ignoran el favicon SVG.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const PUBLIC = fileURLToPath(new URL('../public/', import.meta.url));
const brand = { pine900: '#10302b', coral500: '#f2704f', cream50: '#fbf8f3' };

// Datos duplicados a propósito de src/data/clinic.ts para no compilar TS desde el script.
const name = 'Clínica Veterinaria Huella Viva';
const shortName = 'Huella Viva';

/** Logo cuadrado. `padding` (0–1) deja margen para iconos "maskable" (zona segura de Android). */
const logo = (size, { rounded = false, padding = 0.14 } = {}) => {
  const inner = size * (1 - padding * 2);
  const scale = inner / 64;
  const offset = size * padding;
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" rx="${rounded ? size * 0.22 : 0}" fill="${brand.pine900}"/>
  <g transform="translate(${offset} ${offset}) scale(${scale})" fill="${brand.coral500}">
    <ellipse cx="32" cy="40" rx="13" ry="11"/>
    <circle cx="15" cy="24" r="6"/><circle cx="25.5" cy="13" r="6"/>
    <circle cx="38.5" cy="13" r="6"/><circle cx="49" cy="24" r="6"/>
  </g>
</svg>`);
};

const icons = [
  { file: 'favicon-32x32.png', size: 32, options: { rounded: true, padding: 0.08 } },
  { file: 'apple-touch-icon-180x180.png', size: 180, options: {} }, // iOS aplica su propia máscara
  { file: 'icon-192x192.png', size: 192, options: { rounded: true } },
  { file: 'icon-512x512.png', size: 512, options: { rounded: true } },
  { file: 'icon-maskable-512x512.png', size: 512, options: { padding: 0.24 } },
];

for (const { file, size, options } of icons) {
  const info = await sharp(logo(size, options))
    .png({ compressionLevel: 9 })
    .toFile(PUBLIC + file);
  console.log(`${file} → ${info.width}×${info.height}, ${(info.size / 1024).toFixed(1)} KB`);
}

const manifest = {
  name,
  short_name: shortName,
  lang: 'es',
  start_url: '/',
  display: 'browser',
  background_color: brand.cream50,
  theme_color: brand.pine900,
  icons: [
    { src: '/icon-192x192.png', sizes: '192x192', type: 'image/png' },
    { src: '/icon-512x512.png', sizes: '512x512', type: 'image/png' },
    { src: '/icon-maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
};
writeFileSync(PUBLIC + 'site.webmanifest', JSON.stringify(manifest, null, 2) + '\n');
console.log('site.webmanifest ✔');
