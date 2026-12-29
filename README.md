# La sala de espera

[![Datos EPS](https://github.com/Jairo-Andres/sala-de-espera/actions/workflows/eps-datos.yml/badge.svg)](https://github.com/Jairo-Andres/sala-de-espera/actions/workflows/eps-datos.yml)
[![Licencia MIT](https://img.shields.io/badge/licencia-MIT-1A7F37)](LICENSE)

**¿Cuántos días espera un paciente por una cita médica en Colombia?** Este dashboard muestra lo que publican los propios hospitales y EPS, sin sacar conclusiones que los datos no sostienen.

[Entrar a la sala](https://sala-de-espera-bice.vercel.app) · [Sala de las EPS](https://sala-de-espera-bice.vercel.app/#eps) · [API que la alimenta](https://github.com/Jairo-Andres/datos-abiertos-citas-api) · [English](README.en.md)

![Portada de La sala de espera: un turnero muestra que Anestesiología en el Hospital de Colón promedia 14 días de espera](docs/img/inicio.webp)

> La API usa un plan gratuito que se duerme: la primera visita puede tardar hasta un minuto en cargar.

## Dos salas

| Hospitales | EPS |
|---|---|
| ![Capítulo La fila: cada silla ocupada es un día de espera, comparado entre siete unidades](docs/img/la-fila.webp) | ![Sala de las EPS: turnero con los 3,1 días que EPS Sura reporta para medicina general](docs/img/sala-eps.webp) |
| Lo que publican hospitales, redes y subredes: turnero, tu ciudad, quién espera más, evolución en el tiempo y archivo histórico 2016–2021. | Los días que Nueva EPS, Salud Total y EPS Sura reportan cada mes, comparados con los estándares de la Circular Externa 038 de 2025. |

## Cómo se evita engañar con los datos

- **Sin ranking único.** Los hospitales miden distinto, así que cada comparación separa la definición y el periodo.
- **Cada dato lleva su fecha y su fuente.** Si tiene más de un año, se marca con «Dato de AAAA».
- **Lo que no pasa la validación no se publica.** Aparece como «sin dato», con el motivo.
- **Avisa cuando algo falla:** si la última carga es vieja o una fuente está caída, la página lo dice.

## Cómo funciona

```mermaid
flowchart LR
    D[datos.gov.co y<br/>portal de Bogotá] --> E[ETL en pandas]
    E --> A["API FastAPI<br/>(otro repositorio)"]
    A --> H[Sala de hospitales]
    P[Páginas y PDF<br/>de las EPS] --> Q["pipeline/eps<br/>Python, dos veces al mes"]
    Q -->|valida| J[(sala-eps.json)]
    J --> S[Sala de las EPS]
```

## Tecnologías

| Parte | Con qué |
|---|---|
| Interfaz | React 18 · Vite · Tailwind CSS · gráficos SVG propios, sin librerías |
| Datos de EPS | Python · pypdf · Poppler |
| Calidad | Vitest · pytest · Playwright y axe-core (WCAG 2.1 A y AA) |
| Infraestructura | GitHub Actions · Vercel |

Es bilingüe (ES/EN), tiene modo claro y oscuro, se diseñó primero para el celular y respeta `prefers-reduced-motion`.

## Correrlo en local

Requisitos: Node 20.19 o superior (o 22.12 en adelante).

```bash
npm install
npm run dev          # http://localhost:5173
npm test             # pruebas de las funciones de datos
npm run e2e          # pruebas de navegador (la primera vez: npx playwright install chromium)
```

Las pruebas de navegador abren la versión compilada en tamaño de escritorio y de celular, con respuestas guardadas de la API. Si cambia un endpoint, se actualizan con `npm run e2e:grabar`.

Usa la API pública por defecto. Para apuntar a otra, copia `.env.example` a `.env` y cambia `VITE_API_URL`.

**Capturas y accesibilidad**, sobre la versión compilada:

```bash
npm run build
npx vite preview --port 4173      # en otra terminal
node scripts/auditar.mjs capturas/actual
```

**Pipeline de las EPS** (necesita Poppler):

```bash
pip install -r pipeline/requirements.txt
python -m pipeline.eps.run --dry-run
```

## Estructura

```
src/            interfaz: sala de hospitales, sala de las EPS y textos ES/EN
pipeline/eps/   descarga, lectura, validación y publicación de los datos de EPS
data/eps/       registros por EPS y año, y estado de cada fuente
public/data/    el JSON que lee la sala de las EPS
scripts/        capturas, accesibilidad e imagen para compartir
docs/           guías y notas
```

## Documentación

| Documento | Contenido |
|---|---|
| [Qué muestra cada sección](docs/secciones.md) | De dónde sale cada número de la sala de hospitales |
| [La sala de las EPS](docs/sala-eps.md) | Fuentes, validación, automatización y fallos frecuentes |
| [Operación](docs/operacion.md) | Despliegue y qué revisar si algo se cae |
| [Notas de diseño](docs/notas/2026-10-05.md) | Decisiones de la primera versión |

## Licencia

Código bajo licencia [MIT](LICENSE). Los datos son de cada entidad vía datos.gov.co (CC BY-SA 4.0) y el portal de datos abiertos de Bogotá (CC BY 4.0).

---

Hecho por [Jairo Sierra](https://www.linkedin.com/in/jairo-andres31-analyst) · parte de su [portafolio](https://portafolio-jairo-sierra.vercel.app)
