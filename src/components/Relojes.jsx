import { useMemo, useState } from 'react';
import { useLang } from '../lib/i18n.js';
import { useEnVista, useReducedMotion } from '../lib/hooks.js';
import Capitulo from './Capitulo.jsx';

const MESES_POR = { mes: 1, trimestre: 3, semestre: 6 };

/**
 * Reloj de un año: 12 marcas, una por mes. La cuña rellena es lo que abarca un solo
 * dato publicado (1, 3 o 6 meses). Mientras más grande, más se suavizan los picos.
 */
function RelojAnual({ meses, titulo, visto }) {
  // Cuña dibujada como un círculo de trazo grueso: el trazo crece de 0 a su periodo al entrar en pantalla.
  const r = 13;
  const c = 2 * Math.PI * r;
  const frac = visto ? meses / 12 : 0;
  return (
    <svg viewBox="0 0 64 64" width="56" height="56" role="img" aria-label={titulo} className="shrink-0">
      <circle cx="32" cy="32" r="30" fill="var(--color-bg)" stroke="var(--color-border-strong)" strokeWidth="2" />
      <circle className="reloj__cuna" cx="32" cy="32" r={r} fill="none" stroke="var(--ink-d)" strokeWidth={r * 2} strokeDasharray={`${(frac * c).toFixed(2)} ${c.toFixed(2)}`} transform="rotate(-90 32 32)" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <line key={i} x1={32 + 27 * Math.sin(a)} y1={32 - 27 * Math.cos(a)} x2={32 + 30 * Math.sin(a)} y2={32 - 30 * Math.cos(a)} stroke="var(--color-fg)" strokeWidth={i % 3 === 0 ? 2 : 1} />;
      })}
      <line className="reloj__aguja" x1="32" y1="32" x2="32" y2="8" stroke="var(--color-fg)" strokeWidth="2.5" strokeLinecap="round" style={{ transform: `rotate(${frac * 360}deg)` }} />
      <circle cx="32" cy="32" r="2.5" fill="var(--color-fg)" />
    </svg>
  );
}

/** Cómo se mide: las advertencias a la vista y la ficha de cada unidad plegada. */
export default function Metodo({ registros, unidades }) {
  const { t, lang } = useLang();
  const reduce = useReducedMotion();
  const [abierto, setAbierto] = useState(false);
  const [refLista, vistoLista] = useEnVista({ threshold: 0.1 });
  const visto = reduce || vistoLista;
  const grupos = useMemo(() => {
    const m = new Map();
    for (const r of registros) {
      if (!m.has(r.hospital)) m.set(r.hospital, { gran: new Set(), def: new Set(), citas: false });
      const f = m.get(r.hospital);
      f.gran.add(r.granularidad);
      f.def.add(r.definicion);
      if (r.citas != null) f.citas = true;
    }
    const orden = ['mes', 'trimestre', 'semestre'];
    // Unidades con exactamente la misma forma de medir se muestran juntas (p. ej. las 4 subredes de Bogotá).
    const g = new Map();
    for (const [nombre, f] of m) {
      const u = unidades.get(nombre) ?? { nombre, corto: nombre };
      const gran = orden.filter((x) => f.gran.has(x));
      const def = [...f.def].sort();
      const k = [u.tipo, gran, def, u.estadoDefinicion, f.citas].join('|');
      if (!g.has(k)) g.set(k, { us: [], gran, def, citas: f.citas, estado: u.estadoDefinicion, tipo: u.tipo });
      g.get(k).us.push(u);
    }
    return [...g.values()]
      .map((x) => ({ ...x, us: x.us.sort((a, b) => a.corto.localeCompare(b.corto, 'es')) }))
      .sort((a, b) => MESES_POR[a.gran[0]] - MESES_POR[b.gran[0]] || a.us[0].corto.localeCompare(b.us[0].corto, 'es'));
  }, [registros, unidades]);

  const nombreGrupo = (us) => {
    if (us.length === 1) return us[0].corto;
    const mun = us[0].municipio;
    if (us.every((u) => u.municipio === mun)) return `${mun}: ${us.map((u) => u.corto.replace(`${mun} `, '')).join(', ')}`;
    return us.map((u) => u.corto).join(', ');
  };
  const tipoGrupo = (tipo, n) => {
    const base = t.tipo[tipo] ?? '';
    if (n === 1) return base;
    return lang === 'es' ? `${n} ${base.toLowerCase()}es` : `${n} ${base.toLowerCase()}s`;
  };

  const tituloReloj = (g) => (lang === 'es'
    ? `Un dato abarca ${MESES_POR[g]} ${MESES_POR[g] === 1 ? 'mes' : 'meses'} del año`
    : `One value covers ${MESES_POR[g]} ${MESES_POR[g] === 1 ? 'month' : 'months'} of the year`);

  return (
    <Capitulo id="capitulo-2" kicker={t.c2Kicker} titulo={t.c2Titulo} texto={t.c2Texto} >
      <div className="v-callout">
        <h3 className="text-lg">{t.notaTitulo}</h3>
        <ul>{t.nota.map((n) => <li key={n}>{n}</li>)}</ul>
      </div>
      <button type="button" className="v-btn mt-4" aria-expanded={abierto} aria-controls="fichas-medida" onClick={() => setAbierto(!abierto)}>
        {abierto ? t.c2Ocultar : t.c2Ver} <span aria-hidden="true">{abierto ? '↑' : '↓'}</span>
      </button>
      <div id="fichas-medida" className="mt-6" hidden={!abierto}>
      <ul ref={refLista} className="v-pubs">
        {grupos.map(({ us, gran, def, citas, estado, tipo }) => (
          <li key={us[0].nombre} className="v-card">
            <div className="flex items-start gap-3">
              <RelojAnual meses={MESES_POR[gran[0]]} titulo={tituloReloj(gran[0])} visto={visto} />
              <div className="min-w-0">
                <h3>{nombreGrupo(us)}</h3>
                <p className="v-fine">{tipoGrupo(tipo, us.length)}</p>
              </div>
            </div>
            <dl>
              <div><dt>{t.colPeriodo}</dt><dd>{gran.map((g) => t.gran[g]).join(' + ')}</dd></div>
              <div>
                <dt>{t.colDefinicion}</dt>
                <dd>
                  {def.map((d) => t.def[d]).join(' + ')}{' '}
                  <span className={`v-chip ${(estado ?? 'asumida') === 'asumida' ? 'v-chip--warn' : 'v-chip--neutral'}`}>{t.estadoDef[estado ?? 'asumida']}</span>
                </dd>
              </div>
              <div><dt>{t.colCitas}</dt><dd>{citas ? t.si : t.no}</dd></div>
            </dl>
          </li>
        ))}
      </ul>
      </div>
    </Capitulo>
  );
}
