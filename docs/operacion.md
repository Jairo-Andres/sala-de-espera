# Operación

[← Volver al README](../README.md)

## Despliegue (Vercel, plan Hobby)

1. *Add New → Project*, importa este repo. Vercel detecta Vite: build `npm run build`, salida `dist`.
2. (Opcional) En *Environment Variables*, `VITE_API_URL` con la URL de la API.
3. Deploy. No hay secretos: la API es pública y de solo lectura.

## Qué revisar si algo se cae

| Síntoma | Causa probable | Qué hacer |
|---|---|---|
| "Cargando datos…" tarda hasta un minuto | Render duerme la API tras ~15 min sin uso | Es normal. Antes de una demo, abre la API un minuto antes |
| "No pudimos traer los datos" | La API no despertó a tiempo, o Supabase pausó la base | Pulsa *Reintentar*. Si sigue, revisa `/health` de la API y su README |
| Error de CORS en la consola | La API dejó de enviar `Access-Control-Allow-Origin` | Revisa la configuración de CORS en la API |
| El archivo Clicsalud no muestra departamentos o ciudades | `/resumen` no respondió | Revisa `/resumen?agrupar_por=departamento&tipo=ips` en la API |
| Todo falla con HTTP 422 | La API desplegada es anterior a `tipo` con varios valores | Despliega la última versión de la API en Render |
| Aviso amarillo de datos viejos o fuentes caídas | El ETL semanal falló o Supabase se pausó | Sigue "Qué revisar si algo se cae" en el README de la API |
| Las fuentes tipográficas se ven distintas | Google Fonts bloqueado | El sitio usa la fuente de respaldo; no afecta los datos |

Los fallos propios de la sala de las EPS están en [su guía](sala-eps.md#qué-revisar-si-algo-se-cae).
