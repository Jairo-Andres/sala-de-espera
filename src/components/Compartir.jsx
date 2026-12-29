import { useEffect, useState } from 'react';
import { construirEnlace } from '../lib/enlace.js';
import { useLang } from '../lib/i18n.js';

/** Botón que copia un enlace a la sección `id` con la selección actual. */
export default function Compartir({ id, params, que }) {
  const { t } = useLang();
  const [estado, setEstado] = useState(null); // null | 'copiado' | url (si el navegador no deja copiar)
  const url = construirEnlace(window.location.href, id, params);
  useEffect(() => { setEstado(null); }, [url]);
  useEffect(() => {
    if (estado !== 'copiado') return undefined;
    const r = setTimeout(() => setEstado(null), 2500);
    return () => clearTimeout(r);
  }, [estado]);
  const copiar = async () => {
    try { await navigator.clipboard.writeText(url); setEstado('copiado'); } catch { setEstado(url); }
  };
  return (
    <div className="v-compartir">
      <button type="button" className="v-btn" onClick={copiar}>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1" /></svg>
        {t.copiarEnlace}<span className="sr-only">: {que}</span>
      </button>
      <span role="status" className="v-fine">{estado === 'copiado' ? t.enlaceCopiado : ''}</span>
      {estado && estado !== 'copiado' && <input className="v-select" readOnly value={estado} aria-label={t.copiaManual} onFocus={(e) => e.target.select()} autoFocus />}
    </div>
  );
}
