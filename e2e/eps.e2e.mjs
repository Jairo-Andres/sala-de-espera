import { expect, sinFallasDeAccesibilidad, test } from './base.mjs';

// Los datos de esta sala se actualizan cada mes en el repo: aquí no se revisan valores, solo el comportamiento.
const lineas = (page) => page.locator('#eps-tendencia .v-series button');

test('se pasa de hospitales a EPS y de vuelta', async ({ page }) => {
  await page.goto('/');
  const salas = page.getByRole('navigation', { name: 'Salas' });
  await salas.getByRole('link', { name: 'EPS' }).click();
  await expect(lineas(page).first()).toBeVisible();
  await expect(page).toHaveTitle(/La sala de las EPS/);
  await salas.getByRole('link', { name: 'Hospitales' }).click();
  await expect(page.locator('#tu-ciudad .v-stat').first()).toBeVisible();
});

test('resaltar una EPS queda en la dirección y sobrevive a recargar', async ({ page }) => {
  await page.goto('/#eps');
  await lineas(page).nth(1).click();
  await expect(lineas(page).nth(1)).toHaveAttribute('aria-pressed', 'true');
  await expect(page).toHaveURL(/mm_eps=/);
  await page.reload();
  await expect(lineas(page).nth(1)).toHaveAttribute('aria-pressed', 'true');
  await expect(lineas(page).nth(0)).toHaveAttribute('aria-pressed', 'false');
});

for (const tema of ['light', 'dark']) {
  test(`accesibilidad WCAG 2.1 AA, tema ${tema}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: tema, reducedMotion: 'reduce' });
    await page.goto('/#eps');
    await lineas(page).nth(1).click();
    await sinFallasDeAccesibilidad(page);
  });
}
