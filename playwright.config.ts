import { defineConfig, devices } from '@playwright/test';

// Puerto propio (≠ 4321 de `npm run dev`) para no probar nunca contra el servidor de desarrollo.
const PORT = 4322;
const BASE_URL = `http://localhost:${PORT}`;

/**
 * E2E contra el build de producción (no el dev server): así medimos el HTML/JS real
 * que recibe el usuario, incluido el presupuesto de JS y el CLS.
 */
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  ...(process.env.CI ? { workers: 1 } : {}),
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'desktop-chromium',
      use: { ...devices['Desktop Chrome'] },
      testIgnore: /performance.spec.ts/,
    },
    { name: 'mobile-chromium', use: { ...devices['Pixel 7'] }, testIgnore: /performance.spec.ts/ },
    // Medición de rendimiento: después del resto y en serie, sin otros navegadores compitiendo
    // por CPU (la contención inflaba las tareas largas y daba falsos fallos).
    {
      name: 'performance-mobile',
      use: { ...devices['Pixel 7'] },
      testMatch: /performance.spec.ts/,
      dependencies: ['desktop-chromium', 'mobile-chromium'],
    },
  ],
  webServer: {
    command: `npm run build && npx astro preview --port ${PORT}`,
    url: BASE_URL,
    // Siempre build + preview frescos: un servidor ajeno en el puerto haría fallar el arranque.
    reuseExistingServer: false,
    timeout: 180_000,
  },
});
