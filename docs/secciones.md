# Qué muestra cada sección

[← Volver al README](../README.md)

Arriba hay un **selector de periodo** (Desde 2023, por defecto; Desde 2020; Todo) que se pasa a la API como `desde_anio` y filtra toda la sala salvo el Archivo Clicsalud. Los datos con más de un año llevan la marca **"Dato de AAAA"**. Si la última carga del ETL tiene fuentes caídas o más de 8 días, aparece un aviso; en el pie, el estado de la carga ("Al día", fecha y fuentes ok).

1. **Turnero:** cada turno es un dato real (el último promedio publicado por una unidad para una especialidad), con su periodo y enlace a la fuente.
2. **Hallazgos ("Lo que sí dicen los datos"):** hasta 4 tarjetas calculadas en vivo que solo comparan una unidad consigo misma o con la norma: la mayor brecha entre especialidades del mismo hospital, el mayor aumento de una misma serie (si lo hay en el periodo elegido), cuántos datos de medicina general y odontología están dentro del plazo de 3 días hábiles de la Resolución 1552 de 2013 y cuántas unidades publican. Promedios anuales ponderados por citas, solo años completos.
3. **Tu ciudad:** promedio por especialidad en la ciudad elegida (Bogotá por defecto), con `/resumen`. Dice si es ponderado por citas o promedio simple; si todas miden igual, lo dice una sola vez.
4. **Tu fecha:** se elige especialidad, lugar y fecha, y suma el último promedio publicado.
5. **Quién espera más:** con `/ranking`, una especialidad a la vez, solo entre unidades con la misma definición y periodo (nunca un ranking único). Las series con una sola unidad van aparte, en una tabla.
6. **La fila:** una silla por cada día de espera, último dato de cada unidad para la especialidad elegida. La escena 3D solo sale en pantallas de más de 640 px.
7. **Explora:** evolución en el tiempo, comparación por especialidad y mapa por mes, cada uno con su tabla.
8. **Unidades:** las incluidas (hospitales, red y subredes), su periodo cubierto y su fuente.
9. **Cómo se mide:** las advertencias a la vista y, plegada, la ficha de cada unidad (mes, trimestre o semestre; desde la solicitud o desde la fecha deseada; si la definición es explícita o asumida).
10. **Archivo Clicsalud (2016–2021):** por departamento y ciudad (listas que vienen de la API), lo que reportaron las IPS en cada trimestre o semestre: promedio ponderado por citas, citas, número de IPS y mediana entre IPS, en una sola llamada a `/resumen?agrupar_por=periodo`. Lleva el sello "Histórico 2016–2021" según el campo `historico` de la API.

**Enlaces que guardan la selección:** lo elegido en cada sección queda en la URL (`?ciudad=popayan#tu-ciudad`) y el botón "Copiar enlace" arma uno solo con esa sección. Funciona en las dos salas; un valor que ya no existe se ignora y se usa la opción por defecto. Ver `src/lib/enlace.js`.

Llamadas a la API al cargar: `/estado`, `/hospitales?tipo=hospital,red,subred`, `/oportunidad?tipo=hospital,red,subred&desde_anio=…` (solo el periodo elegido) y `/ranking`. Tu ciudad y el Archivo piden `/resumen` por su cuenta. Requiere la versión de la API que acepta `tipo` con varios valores y `mediana_unidades` (commits 0b3bbb6 y 9198087 del repo de la API): **despliega primero la API**.

Diseño "La sala de espera" con la identidad visual común del portafolio ("Rutas + Cota", ruta **D** Datos). Mobile-first, bilingüe (ES/EN), modo claro y oscuro según el sistema, y respeta `prefers-reduced-motion`.

La imagen para compartir (`public/og.png`) se regenera con `node scripts/og/generar.mjs`.
