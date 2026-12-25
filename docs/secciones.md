# Qué muestra cada sección

[← Volver al README](../README.md)

Arriba hay un **selector de periodo** (Desde 2023, por defecto; Desde 2020; Todo) que se pasa a la API como `desde_anio` y filtra toda la sala salvo el Archivo Clicsalud. Los datos con más de un año llevan la marca **"Dato de AAAA"**. Si la última carga del ETL tiene fuentes caídas o más de 8 días, aparece un aviso; en el pie, el estado de la carga ("Al día", fecha y fuentes ok).

1. **Tu ciudad:** promedio por especialidad en la ciudad elegida (Bogotá por defecto), con `/resumen`. Dice si es ponderado por citas o promedio simple (Bogotá no publica citas).
2. **Quién espera más:** con `/ranking`, un bloque por especialidad, definición y periodo (nunca un ranking único), con el periodo de cada dato. Las series con una sola unidad van aparte, en una tabla.
3. **Hallazgos ("Lo que sí dicen los datos"):** 4 tarjetas calculadas en vivo que solo comparan una unidad consigo misma o con la norma: la mayor brecha entre especialidades del mismo hospital, el mayor aumento de una misma serie, cuántos datos de medicina general y odontología están dentro del plazo de 3 días hábiles de la Resolución 1552 de 2013 y cuántas unidades publican. Promedios anuales ponderados por citas, solo años completos.
4. **Turnero:** cada turno es un dato real (el último promedio publicado por una unidad para una especialidad), con su periodo y enlace a la fuente.
5. **Capítulo 1:** las unidades incluidas (hospitales, red y subredes), su periodo cubierto y su fuente.
6. **Capítulo 2, "Cada reloj marca distinto":** cómo mide cada unidad (mes, trimestre o semestre; desde la solicitud o desde la fecha deseada; si la definición es explícita o asumida).
7. **Capítulo 3, "La fila":** una silla por cada día de espera, último dato de cada unidad para la especialidad elegida.
8. **Explora:** evolución en el tiempo, comparación por especialidad y mapa por mes, cada uno con su tabla.
9. **Archivo Clicsalud (2016–2021):** por departamento y ciudad (listas que vienen de la API), lo que reportaron las IPS en cada trimestre o semestre: promedio ponderado por citas, citas, número de IPS y mediana entre IPS, en una sola llamada a `/resumen?agrupar_por=periodo`. Lleva el sello "Histórico 2016–2021" según el campo `historico` de la API.

Llamadas a la API al cargar: `/estado`, `/hospitales?tipo=hospital,red,subred`, `/oportunidad?tipo=hospital,red,subred&desde_anio=…` (solo el periodo elegido) y `/ranking`. Tu ciudad y el Archivo piden `/resumen` por su cuenta. Requiere la versión de la API que acepta `tipo` con varios valores y `mediana_unidades` (commits 0b3bbb6 y 9198087 del repo de la API): **despliega primero la API**.

Diseño "La sala de espera" con la identidad visual común del portafolio ("Rutas + Cota", ruta **D** Datos). Mobile-first, bilingüe (ES/EN), modo claro y oscuro según el sistema, y respeta `prefers-reduced-motion`.

La imagen para compartir (`public/og.png`) se regenera con `node scripts/og/generar.mjs`.
