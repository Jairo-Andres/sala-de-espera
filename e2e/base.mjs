import { readFileSync } from 'node:fs';
import { test as base, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { clave } from './clave.mjs';

const { grabado, respuestas } = JSON.parse(readFileSync(new URL('./datos/api.json', import.meta.url), 'utf8'));
const API = /^https:\/\/datos-abiertos-citas-api\.onrender\.com\//;

/** Responde con lo grabado y fija la fecha: "Tu fecha" y el aviso de carga vieja dependen de hoy. */
export async function prepararPagina(page, errores = []) {
  page.on('pageerror', (e) => errores.push(`error de JavaScript: ${e.message}`));
  await page.clock.setFixedTime(new Date(grabado));
  await page.route(API, (ruta) => {
    const k = clave(ruta.request().url());
    if (respuestas[k]) return ruta.fulfill({ json: respuestas[k], headers: { 'access-control-allow-origin': '*' } });
    errores.push(`petición sin respuesta grabada: ${k}`);
    return ruta.abort();
  });
  return page;
}

/** `page` con la API grabada. Al final, la prueba falla si hubo errores en la página. */
export const test = base.extend({
  page: async ({ page }, usar) => {
    const errores = [];
    await prepararPagina(page, errores);
    await usar(page);
    expect(errores).toEqual([]);
  },
});

export { API, expect };

export async function sinFallasDeAccesibilidad(page) {
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
}
