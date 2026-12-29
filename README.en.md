# La sala de espera (The waiting room)

[Versión en español](README.md)

![Home page: a queue display shows that Anesthesiology at Hospital de Colón averages 14 days of waiting](docs/img/inicio.webp)

How many days does a patient wait for a medical appointment in Colombia? Some public hospitals publish it as open data, each in its own way. This dashboard shows what that data says, unified by the [open-data API](https://github.com/Jairo-Andres/datos-abiertos-citas-api), without drawing conclusions the data can't support.

- **Demo:** https://sala-de-espera-bice.vercel.app
- **API:** https://datos-abiertos-citas-api.onrender.com ([docs](https://datos-abiertos-citas-api.onrender.com/docs))

## What it shows

At the top, a **period selector** (Since 2023, the default; Since 2020; All) is sent to the API as `desde_anio` and filters the whole room except the Clicsalud archive. Values more than a year old carry a **"Data from YYYY"** tag. If the last ETL run had failing sources or is older than 8 days, a warning appears; the footer shows the load status ("Up to date", date and sources ok).

1. **Your city:** average per specialty in the chosen city (Bogotá by default), from `/resumen`. It says whether it is weighted by appointments or a simple average (Bogotá does not publish appointment counts).
2. **Who waits longest:** from `/ranking`, one block per specialty, definition and period length (never a single ranking), with the period of each value. Series with a single unit are listed separately in a table.
3. **Findings ("What the data does show"):** 4 live cards that only compare a unit with itself or with the regulation: the largest gap between specialties in the same hospital, the largest increase in one series, how many general medicine and dentistry values are within the 3-business-day limit of Resolution 1552 of 2013, and how many units publish. Yearly averages weighted by appointments, complete years only.
4. **Queue display:** every ticket is real data (the latest average a unit published for a specialty), with its period and a link to the source.
5. **Chapter 1:** the units included (hospitals, a network and sub-networks), their period and source.
6. **Chapter 2, "Every clock ticks differently":** how each unit measures (month, quarter or half-year; from the request or from the desired date; explicit or assumed definition).
7. **Chapter 3, "The queue":** one chair per day of waiting, latest value per unit for the chosen specialty.
8. **Explore:** trend over time, comparison by specialty and a month-by-month map, each with its data table.
9. **Clicsalud archive (2016–2021):** by department and city (lists come from the API), what providers reported each quarter or half-year: appointment-weighted average, appointments, number of providers and median across providers, in a single call to `/resumen?agrupar_por=periodo`. It carries the "Historical 2016–2021" seal based on the API's `historico` field.

Requires the API version that accepts several comma-separated `tipo` values and returns `mediana_unidades`: **deploy the API first**.

Shares the portfolio's visual identity ("Rutas + Cota", route **D** Data). Mobile-first, bilingual (ES/EN), light and dark mode, and respects `prefers-reduced-motion`.

## Run locally

```bash
npm install
npm run dev
npm test
npm run e2e   # browser tests (first time: npx playwright install chromium)
```

Browser tests run the production build at desktop and phone sizes against recorded API responses; refresh them with `npm run e2e:grabar` when an endpoint changes.

Uses the Render API by default; set `VITE_API_URL` in `.env` to change it.

Self-check: `npm run build`, then `npx vite preview --port 4173` and `node scripts/auditar.mjs capturas/actual` (screenshots at 390 and 1280 px plus axe-core, WCAG 2.1 A/AA).

## Deployment (Vercel, Hobby plan)

Import the repo in Vercel (Vite is detected: `npm run build`, output `dist`), optionally set `VITE_API_URL`, and deploy. There are no secrets.

## What to check if something goes down

| Symptom | Likely cause | What to do |
|---|---|---|
| "Loading data…" takes up to a minute | Render sleeps the API after ~15 idle minutes | Expected. Open the API a minute before a demo |
| "We couldn't load the data" | The API didn't wake up in time, or Supabase paused the database | Press *Try again*; then check the API's `/health` and README |
| CORS error in the console | The API stopped sending `Access-Control-Allow-Origin` | Check the API's CORS settings |
| The Clicsalud archive shows no departments or cities | `/resumen` did not respond | Check `/resumen?agrupar_por=departamento&tipo=ips` on the API |
| Everything fails with HTTP 422 | The deployed API predates multi-value `tipo` | Deploy the latest API version on Render |
| Yellow warning about stale data or failing sources | The weekly ETL failed or Supabase paused | Follow "What to check if something goes down" in the API README |

## The insurers’ room (`#eps`)

A second room with the monthly waiting days that **Nueva EPS**, **Salud Total** and **EPS Sura** report (Resolution 1552 of 2013), compared with the reference standards of External Circular 038 of 2025. A Python pipeline (`pipeline/eps`) discovers, downloads, parses and validates the PDFs; anything that fails a blocking rule is published as "no data" with its reason. Run it with `python -m pipeline.eps.run` (`--dry-run`, `--offline`, `--incremental`), test it with `python -m pytest pipeline/eps/tests`. The GitHub Actions workflow runs twice a month and publishes because the repository variable `EPS_PUBLICAR` is `true`; with any other value it only downloads, validates and reports. Only aggregate figures are published, linking to each original PDF.

If Nueva EPS shows "did not respond to the automated check": its Cloudflare returns 403 to GitHub Actions IPs (since Oct 2026) while a regular computer gets 200. The room keeps the last good data; once a month run `python -m pipeline.eps.run --incremental` locally and push `data/eps` and `public/data/eps`. No proxies or spoofed headers are used. The January 2022 contributivo PDF returns 404 at the source and stays as "no data".

## License

Code under the MIT license. Data belongs to each entity via datos.gov.co (CC BY-SA 4.0) and Bogotá's open data portal (CC BY 4.0).

---

Built by [Jairo Sierra](https://www.linkedin.com/in/jairo-andres31-analyst) · part of his [portfolio](https://portafolio-jairo-sierra.vercel.app/?lang=en)
