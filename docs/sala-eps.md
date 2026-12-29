# La sala de las EPS

[← Volver al README](../README.md)

Segunda sala: los días que **Nueva EPS**, **Salud Total** y **EPS Sura** reportan cada mes para asignar citas (Resolución 1552 de 2013), comparados con los estándares de referencia de la Circular Externa 038 de 2025. La interfaz solo lee `public/data/eps/sala-eps.json`; nunca descarga nada de las EPS en vivo.

```
página índice de Nueva EPS + PDF acumulado de Sura → pipeline/eps (Python) → data/eps (CSV por EPS y año + estado de fuentes) → public/data/eps/sala-eps.json → sala
```

- **Pipeline:** `pip install -r pipeline/requirements.txt` (y Poppler para `pdftotext`), luego `python -m pipeline.eps.run`. Opciones: `--dry-run`, `--offline` (solo caché), `--incremental` (reutiliza los meses ya publicados de Nueva EPS).
- **Salud Total:** publica una fila por clínica; la sala suma solo consultas de primera vez del PBS y calcula Σ días / Σ citas por departamento y a nivel nacional. Se lee desde octubre de 2024 (formato por IPS); los meses anteriores y los PDF de red aliada de enero y febrero de 2025 usan otro formato y quedan registrados como no soportados.
- **Validación:** promedios recalculados desde las sumas y contrastados con el PDF (tolerancia 0,05 días o el redondeo de la fuente), días negativos, cero citas, filas incompletas o repetidas, departamentos y especialidades no reconocidos, meses fuera de secuencia, saltos mes a mes, meses con cifras idénticas a las de otro mes (advertencia en ambos) y contraste con el total nacional. Lo bloqueante se publica como "sin dato" con su motivo; nada se corrige en silencio.
- **Pruebas:** `python -m pytest pipeline/eps/tests` (PDF reales como fixtures, que no se versionan: `python -m pipeline.eps.tests.bajar_fixtures`; en GitHub Actions, Nueva EPS rechaza la descarga y sus pruebas reales se saltan con aviso, así que conviene correrlas en tu equipo) y `npm test`.
- **Automatización:** `.github/workflows/eps-datos.yml` corre los días 12 y 20 de cada mes. Publica porque la variable del repositorio `EPS_PUBLICAR` está en `true`; con otro valor solo descarga, valida e informa.
- **Uso de las fuentes:** robots.txt de ambos sitios permite el acceso. Solo se publican cifras agregadas que la norma obliga a hacer públicas, con enlace a cada PDF; los PDF no se vuelven a publicar. User-Agent identificable y pausas entre peticiones.
- **Vista previa y accesibilidad:** `node scripts/auditar-eps.mjs capturas/eps` (capturas 1440/390, ES/EN, estados especiales y axe-core).

## Qué revisar si algo se cae

| Síntoma | Causa probable | Qué hacer |
|---|---|---|
| El workflow falla con "cambió de formato" | Una EPS cambió las columnas del PDF | Revisa `data/eps/estado_fuentes.json` y ajusta el parser; la sala sigue con lo último validado |
| "Falló la última revisión" en Salud de las fuentes | La página no respondió o bloqueó el acceso | Espera al reintento del día 20; si sigue, revisa la URL en `pipeline/eps/config.py` |
| Nueva EPS dice "no respondió a la revisión automática" | Cloudflare de Nueva EPS responde 403 a las IP de GitHub Actions (desde oct. 2026); desde un equipo normal responde 200 | La sala conserva el último dato bueno. Una vez al mes corre `python -m pipeline.eps.run --incremental` en tu equipo y sube los cambios de `data/eps` y `public/data/eps`. No se usan proxies ni cabeceras falsas |
| EPS Sura muestra "último dato publicado" | El PDF no se pudo descargar o cambió de formato | La sala conserva lo ya publicado de Sura. Si cambió el formato, ajusta `parser_sura.py` |
| Falta contributivo de enero de 2022 en Nueva EPS | El PDF de la EPS responde 404 | No hay arreglo de nuestro lado; queda como "sin dato" |
| Aparece un mes con "sin dato" | No pasó una regla bloqueante | Es intencional; el motivo está en la bandera del registro |
