import { defineConfig } from '@playwright/test';

// Pruebas de navegador sobre la versión compilada, con respuestas guardadas de la API (e2e/datos/api.json):
// no dependen de que Render esté despierto ni de los datos de la semana.
const PUERTO = 4174;
const base = { browserName: 'chromium', locale: 'es-CO', timezoneId: 'America/Bogota', colorScheme: 'light', contextOptions: { reducedMotion: 'reduce' } };

export default defineConfig({
  testDir: 'e2e',
  testMatch: '*.e2e.mjs',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 4,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: `http://localhost:${PUERTO}/`, trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: [
    { name: 'escritorio', use: { ...base, viewport: { width: 1280, height: 850 } } },
    { name: 'celular', use: { ...base, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } },
  ],
  webServer: {
    command: `npm run build && npx vite preview --port ${PUERTO} --strictPort`,
    url: `http://localhost:${PUERTO}/`,
    timeout: 90_000,
    reuseExistingServer: false,
  },
});
