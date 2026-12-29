import { API, expect, prepararPagina, sinFallasDeAccesibilidad, test } from './base.mjs';

const titulo = (page, ciudad) => page.getByRole('heading', { name: `¿Cuánto se espera en ${ciudad}?` });
const tarjetas = (page) => page.locator('#tu-ciudad .v-stat');

test('cambiar de ciudad actualiza las tarjetas y la dirección', async ({ page }) => {
  await page.goto('/');
  await expect(titulo(page, 'Bogotá')).toBeVisible();
  await expect(tarjetas(page).first()).toBeVisible();
  const antes = await tarjetas(page).allInnerTexts();

  await page.locator('#tu-ciudad').getByLabel('Ciudad').selectOption('Popayán');
  await expect(titulo(page, 'Popayán')).toBeVisible();
  await expect(page).toHaveURL(/\?ciudad=popayan/);
  await expect.poll(() => tarjetas(page).allInnerTexts()).not.toEqual(antes);
});

test('el enlace copiado abre la misma vista en otro navegador', async ({ page, context, browser, contextOptions, viewport, baseURL }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  const ranking = page.locator('#ranking');
  const inicial = await ranking.locator('h3').first().innerText();
  await ranking.locator('.v-tabs button').nth(2).click();
  await expect(ranking.locator('h3').first()).not.toHaveText(inicial);
  const elegido = await ranking.locator('h3').first().innerText();
  // El portapapeles es del sistema y las pruebas corren a la vez: se captura lo que la página copia.
  await page.evaluate(() => { navigator.clipboard.writeText = async (x) => { window.copiado = x; }; });
  await ranking.getByRole('button', { name: /Copiar enlace/ }).click();
  await expect(ranking.getByRole('status')).toContainText('Enlace copiado');
  const enlace = await page.evaluate(() => window.copiado);
  expect(enlace).toMatch(/\?espera=[a-z-]+#ranking$/);

  const otro = await browser.newContext({ ...contextOptions, viewport, baseURL, locale: 'es-CO' });
  const nueva = await prepararPagina(await otro.newPage());
  await nueva.goto(enlace);
  await expect(nueva.locator('#ranking h3').first()).toHaveText(elegido);
  await expect(nueva.locator('#ranking')).toBeInViewport();
  await otro.close();
});

test('un enlace con valores que no existen usa los de siempre', async ({ page }) => {
  await page.goto('/?ciudad=atlantida&espera=nada&ver=x&periodo=1999#tu-ciudad');
  await expect(titulo(page, 'Bogotá')).toBeVisible();
  await expect(tarjetas(page).first()).toBeVisible();
});

test('si la API falla, avisa y deja reintentar', async ({ page }) => {
  await page.route(API, (r) => r.fulfill({ status: 503, json: {}, headers: { 'access-control-allow-origin': '*' } }));
  await page.goto('/');
  await expect(page.getByText('No pudimos traer los datos')).toBeVisible();
  await page.unroute(API);
  await prepararPagina(page);
  await page.getByRole('button', { name: 'Reintentar' }).click();
  await expect(tarjetas(page).first()).toBeVisible();
});

test('el idioma cambia y se recuerda al recargar', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Cambiar idioma a inglés' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('#tu-ciudad').getByRole('button', { name: /Copy link/ })).toBeVisible();
});

test('la página no se desborda a lo ancho', async ({ page }) => {
  await page.goto('/');
  await expect(tarjetas(page).first()).toBeVisible();
  // La página recorta lo que se sale (no aparece scroll), así que se mide cada elemento. Se ignoran los que
  // están dentro de una zona que se desliza o recorta a propósito.
  const salidos = await page.evaluate(() => {
    const ancho = document.documentElement.clientWidth;
    const contenido = document.getElementById('contenido');
    const enZonaPropia = (el) => {
      for (let p = el.parentElement; p && p !== contenido; p = p.parentElement) if (getComputedStyle(p).overflowX !== 'visible') return true;
      return false;
    };
    return [...contenido.querySelectorAll('*')]
      .filter((el) => el.getBoundingClientRect().right > ancho + 1 && !enZonaPropia(el))
      .map((el) => `${el.tagName}.${el.getAttribute('class') ?? ''}`).slice(0, 5);
  });
  expect(salidos).toEqual([]);
});

for (const tema of ['light', 'dark']) {
  test(`accesibilidad WCAG 2.1 AA, tema ${tema}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: tema, reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(tarjetas(page).first()).toBeVisible();
    await sinFallasDeAccesibilidad(page);
  });
}
