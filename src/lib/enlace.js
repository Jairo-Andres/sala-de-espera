import { useCallback, useState } from 'react';

// La selección de cada sección vive en la URL (?ciudad=popayan#tu-ciudad), en minúsculas y sin tildes.
// Un valor que ya no existe se ignora y la sección usa su opción por defecto.

export const slug = (x) => String(x ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Opción cuyo slug coincide con el texto de la URL, o undefined. */
export const buscarOpcion = (opciones, texto, aTexto = (o) => o) => (texto ? opciones.find((o) => slug(aTexto(o)) === texto) : undefined);

/** Enlace a una sección con su selección explícita. Conserva el periodo, que cambia los datos. */
export function construirEnlace(href, id, params) {
  const u = new URL(href);
  const q = new URLSearchParams();
  const periodo = u.searchParams.get('periodo');
  if (periodo && !id.startsWith('eps')) q.set('periodo', periodo);
  for (const [k, v] of Object.entries(params)) {
    const s = Array.isArray(v) ? v.map(slug).join('.') : slug(v);
    if (s) q.set(k, s);
  }
  u.search = q.toString();
  u.hash = id;
  return u.href;
}

export const leerParam = (clave) => new URLSearchParams(window.location.search).get(clave);

export function escribirParam(clave, valor) {
  const u = new URL(window.location.href);
  if (valor) u.searchParams.set(clave, valor); else u.searchParams.delete(clave);
  try { window.history.replaceState(window.history.state, '', u); } catch { /* el navegador limita los cambios seguidos */ }
}

/** Texto guardado en la URL (o null) y la función que lo cambia. */
export function useParam(clave) {
  const [texto, setTexto] = useState(() => leerParam(clave));
  const cambiar = useCallback((v) => {
    const s = Array.isArray(v) ? v.map(slug).join('.') : slug(v);
    setTexto(s || null);
    escribirParam(clave, s);
  }, [clave]);
  return [texto, cambiar];
}

/** Como useState, pero para elegir una de `opciones` y recordarla en la URL. */
export function useOpcion(clave, opciones, defecto, aTexto = (o) => o) {
  const [texto, setTexto] = useParam(clave);
  const cambiar = (o) => setTexto(o == null ? null : aTexto(o));
  return [buscarOpcion(opciones, texto, aTexto) ?? defecto, cambiar];
}

/**
 * Lleva a la sección del enlace compartido. Las secciones de arriba siguen creciendo mientras llegan
 * sus datos, así que se corrige la posición unos segundos, hasta que la persona toque la página.
 */
export function irASeccionInicial() {
  const id = window.location.hash.slice(1);
  const el = id && id !== 'portada' && document.getElementById(id);
  if (!el) return undefined;
  const ir = () => el.scrollIntoView({ behavior: 'instant', block: 'start' });
  const ro = new ResizeObserver(ir);
  const gestos = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
  const fin = () => { ro.disconnect(); clearTimeout(reloj); gestos.forEach((g) => window.removeEventListener(g, fin)); };
  const reloj = setTimeout(fin, 6000);
  gestos.forEach((g) => window.addEventListener(g, fin, { passive: true }));
  ro.observe(document.getElementById('contenido'));
  ir();
  return fin;
}
