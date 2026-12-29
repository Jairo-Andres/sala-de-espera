import { useId, useMemo, useState } from 'react';

const hoy = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** Fecha de solicitud + días del promedio elegido. Es una referencia, no una promesa. */
export function sumarDias(iso, dias) {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d + Math.round(dias));
}

/** "Si pidieras la cita hoy": opciones = [{ grupo (especialidad), etiqueta, valor (días) }] con valor no nulo. */
export default function Estimador({ opciones, t, lang }) {
  const idSel = useId();
  const idFecha = useId();
  const idGrupo = useId();
  const grupos = useMemo(() => [...new Set(opciones.map((o) => o.grupo))].sort((a, b) => a.localeCompare(b, lang)), [opciones, lang]);
  const [grupo, setGrupo] = useState(null);
  // Al cambiar de idioma o de periodo el grupo elegido puede no existir: se vuelve al primer turno.
  const g = grupos.includes(grupo) ? grupo : opciones[0]?.grupo;
  const delGrupo = useMemo(() => opciones.filter((o) => o.grupo === g), [opciones, g]);
  const [sel, setSel] = useState(0);
  const [fecha, setFecha] = useState(hoy);
  const op = delGrupo[Math.min(sel, delGrupo.length - 1)];
  const resultado = useMemo(() => (op && fecha ? sumarDias(fecha, op.valor) : null), [op, fecha]);
  if (!opciones.length) return null;
  const dias = Math.round(op.valor);
  return (
    <section className="v-block v-alt" id="estimador" aria-labelledby="estimador-titulo">
      <div className="v-wrap">
      <div className="v-sh">
        <span className="v-eyebrow">{t.estKicker}</span>
        <h2 id="estimador-titulo">{t.estTitulo}</h2>
        <p>{t.estTexto}</p>
      </div>
      <div className="v-est">
        <div className="v-f">
          <label htmlFor={idGrupo}>{t.estEspecialidad}</label>
          <select id={idGrupo} value={g} onChange={(e) => { setGrupo(e.target.value); setSel(0); }}>
            {grupos.map((x) => <option key={x} value={x}>{x}</option>)}
          </select>
        </div>
        <div className="v-f">
          <label htmlFor={idSel}>{t.estDato}</label>
          <select id={idSel} value={Math.min(sel, delGrupo.length - 1)} onChange={(e) => setSel(Number(e.target.value))}>
            {delGrupo.map((o, k) => <option key={o.etiqueta} value={k}>{o.etiqueta}</option>)}
          </select>
        </div>
        <div className="v-f">
          <label htmlFor={idFecha}>{t.estFecha}</label>
          <input id={idFecha} type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} />
        </div>
        <output className="v-estout" aria-live="polite" htmlFor={`${idGrupo} ${idSel} ${idFecha}`}>
          {resultado ? (
            <>
              <span className="v-eyebrow">{t.estHacia}</span>
              <b>{resultado.toLocaleDateString(lang === 'es' ? 'es-CO' : 'en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</b>
              <span className="v-fine">{t.estDetalle(dias, op.valorTexto)}</span>
            </>
          ) : <span>{t.estSinFecha}</span>}
        </output>
      </div>
      </div>
    </section>
  );
}
