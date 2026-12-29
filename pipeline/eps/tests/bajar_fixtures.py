"""Descarga los PDF de prueba (con el mismo User-Agent y pausas del pipeline) y verifica su hash.

    python -m pipeline.eps.tests.bajar_fixtures

Si un sitio rechaza la descarga (Nueva EPS responde 403 a GitHub Actions), se deja una marca
<archivo>.bloqueado y las pruebas de ese PDF se saltan con aviso; cualquier otro error sí hace fallar.
"""

import hashlib
import json
import sys
import urllib.error
from pathlib import Path

from pipeline.eps import descargar

DIR = Path(__file__).parent / "fixtures"


def main():
    meta = json.loads((DIR / "fixtures.json").read_text(encoding="utf-8"))["archivos"]
    distintos = 0
    for nombre, info in meta.items():
        destino = DIR / nombre
        marca = DIR / f"{nombre}.bloqueado"
        marca.unlink(missing_ok=True)
        if not destino.exists():
            try:
                destino.write_bytes(descargar.obtener(info["url"]))
            except (descargar.BloqueadoPorRobots, urllib.error.HTTPError) as e:
                if isinstance(e, urllib.error.HTTPError) and e.code not in (401, 403):
                    raise
                marca.write_text(repr(e), encoding="utf-8")
                print(f"::warning::{nombre}: el sitio rechazó la descarga ({e!r}); se saltan sus pruebas")
                continue
        sha = hashlib.sha256(destino.read_bytes()).hexdigest()
        if sha != info["sha256"]:
            distintos += 1
            aviso = "se sobrescribe cada mes" if info.get("se_sobrescribe") else "posible reemisión"
            print(f"AVISO {nombre}: hash distinto del observado el 2026-10-18 ({aviso}): {sha}")
        else:
            print(f"OK {nombre}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
