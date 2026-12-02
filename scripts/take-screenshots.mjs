// Regenera las capturas del README (docs/*.jpg) a partir del build de producción.
// Uso: npm run docs:screenshots   (hace el build, sirve dist/ en un puerto propio y lo cierra).
// Se capturan con movimiento reducido: el contenido sale estático, sin estados a medio animar.
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium, devices } from '@playwright/test';
import sharp from 'sharp';

const PORT = 4330; // distinto del dev (4321) y de los E2E (4322)
const BASE = `http://localhost:${PORT}/`;
const DOCS = fileURLToPath(new URL('../docs/', import.meta.url));

/** Capturas: viewport y si es la página completa; `width` es el ancho final del JPEG. */
const SHOTS = [
  { file: 'landing-hero.jpg', device: { viewport: { width: 1440, height: 900 } }, width: 1440 },
  { file: 'landing-hero-mobile.jpg', device: devices['Pixel 7'], width: 412 },
  {
    file: 'landing-desktop.jpg',
    device: { viewport: { width: 1440, height: 900 } },
    fullPage: true,
    width: 960,
  },
  { file: 'landing-mobile.jpg', device: devices['Pixel 7'], fullPage: true, width: 412 },
];

async function waitForServer(url, timeoutMs = 30_000) {
  const until = Date.now() + timeoutMs;
  while (Date.now() < until) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {
      // aún arrancando
    }
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
  throw new Error(`El preview no respondió en ${url}`);
}

// Comando fijo (sin datos externos) en una sola cadena: `npx` necesita shell en Windows.
const server = spawn(`npx astro preview --port ${PORT}`, { shell: true, stdio: 'ignore' });

try {
  await waitForServer(BASE);
  mkdirSync(DOCS, { recursive: true });
  const browser = await chromium.launch();
  for (const shot of SHOTS) {
    const context = await browser.newContext({ ...shot.device, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto(BASE, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    // Secciones con content-visibility: se renderizan antes de una captura de página completa.
    await page.waitForSelector('html[data-sections="rendered"]', { timeout: 10_000 });
    // Una captura de página completa no hace scroll: las imágenes lazy no se pedirían nunca.
    await page.evaluate(() =>
      Promise.all(
        [...document.images].map((img) => {
          img.loading = 'eager';
          return img.decode().catch(() => {});
        }),
      ),
    );
    if (shot.fullPage) {
      // Los botones flotantes van fijos al borde de la pantalla: en una captura de página
      // completa aparecerían en mitad del hero.
      await page.addStyleTag({
        content: '[data-back-to-top], [data-whatsapp-float] { display: none !important; }',
      });
    }
    await page.waitForTimeout(300);
    const png = await page.screenshot({ fullPage: Boolean(shot.fullPage) });
    await sharp(png)
      .resize({ width: shot.width })
      .jpeg({ quality: 78, mozjpeg: true })
      .toFile(`${DOCS}${shot.file}`);
    console.log(`docs/${shot.file}`);
    await context.close();
  }
  await browser.close();
} finally {
  // En Windows, `shell: true` deja el proceso hijo detrás de un cmd: se cierra el árbol entero.
  if (process.platform === 'win32') spawn('taskkill', ['/pid', String(server.pid), '/t', '/f']);
  else server.kill();
}
