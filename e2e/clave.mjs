/** Identifica una petición por su ruta y sus parámetros, sin importar el orden. */
export function clave(url) {
  const u = new URL(url);
  u.searchParams.sort();
  return decodeURIComponent(`${u.pathname}?${u.searchParams}`);
}
