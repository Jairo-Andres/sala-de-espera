// Vuelve a guardar las respuestas de la API que usan las pruebas: npm run e2e:grabar
// Hazlo cuando cambie un endpoint o los parámetros que pide el dashboard.
import { writeFile } from 'node:fs/promises';
import { clave } from './clave.mjs';

const API = process.env.VITE_API_URL ?? 'https://datos-abiertos-citas-api.onrender.com';
const PROPIOS = 'hospital,red,subred';
const resumen = (p) => ['/resumen', p];
const RUTAS = [
  ['/estado', {}],
  ['/hospitales', { tipo: PROPIOS, limit: 1000 }],
  ['/oportunidad', { tipo: PROPIOS, desde_anio: 2023, limit: 1000, offset: 0 }],
  ['/ranking', { tipo: PROPIOS, desde_anio: 2023, limit: 100 }],
  resumen({ agrupar_por: 'municipio', tipo: PROPIOS, desde_anio: 2023, limit: 1000 }),
  ...['Bogotá', 'Popayán'].map((municipio) => resumen({ agrupar_por: 'especialidad', municipio, tipo: PROPIOS, desde_anio: 2023, limit: 200 })),
  resumen({ agrupar_por: 'departamento', tipo: 'ips', limit: 1000 }),
];

const respuestas = {};
for (const [ruta, params] of RUTAS) {
  const url = `${API}${ruta}?${new URLSearchParams(params)}`;
  const r = await fetch(url);
  if (!r.ok) throw new Error(`HTTP ${r.status} en ${url}`);
  const cuerpo = await r.json();
  if (ruta === '/oportunidad' && cuerpo.total > cuerpo.items.length) throw new Error('Los registros ya no caben en una página: agrega la siguiente a RUTAS');
  respuestas[clave(url)] = cuerpo;
}
await writeFile(new URL('./datos/api.json', import.meta.url), `${JSON.stringify({ grabado: new Date().toISOString(), respuestas })}\n`);
console.log(Object.keys(respuestas).join('\n'));
