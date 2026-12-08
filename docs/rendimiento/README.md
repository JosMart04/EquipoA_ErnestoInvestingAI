# Rendimiento percibido: medición antes y después (Spec W14)

Evidencia de la Spec W14 **G.5.3** (CLS y LCP de laboratorio de todas las páginas, antes y después, mismo equipo y red, 3 repeticiones y mediana), **G.5.2** (desborde a 360, 768 y 1366 px) y **G.7.3** (tabla de mediciones en CSV).

> **PRUEBA_TECNICA_BOT:** estas filas las genera un robot en un navegador. Son mediciones de **laboratorio**: no son datos de campo (CrUX) ni de personas, y no se mide INP, que necesita interacciones reales (G.10.2).

## Método

`tools/medir_web.mjs` replica la auditoría de versiones que hizo el docente en la guía del Lab 14 (repositorio `mbaernestocr-tech/ihc-modelos-conceptuales-lab14`, script `scripts/audit_web_real.py`):

- **LCP y CLS:** se registra un `PerformanceObserver` **antes** de cargar la página. LCP es la última entrada `largest-contentful-paint`. CLS es la suma de las entradas `layout-shift` que no siguen a una acción del usuario.
- **Espera:** 6 s tras el evento `load`.
- **Anchos:** 1366 × 768 y 390 × 844 px. En la medición de escritorio, además, se mide el desborde a 768 y 360 px cambiando el tamaño de la ventana.
- **Objetivos menores de 24 px:** la misma definición del docente. Cuenta los `a[href]`, `button`, `input` y `select` visibles de menos de 24 px de ancho o de alto. Es un conteo bruto e incluye casos que WCAG exceptúa.
- **Otros datos:** manifiesto, service workers registrados, errores JS, recursos fallidos y axe (reglas y nodos con violaciones). axe solo se corre en la primera repetición.
- **Repeticiones:** 3 por página y ancho, cada una en un contexto limpio, sin caché ni datos guardados, en Modo DataLab y es-PE por defecto. El resumen usa la **mediana** de CLS, LCP y KB.
- **Equipo y red:** el mismo equipo (Windows 11) y servidor local (`python -m http.server`) para las dos versiones, con Microsoft Edge sin ventana. Chrome no está instalado; Edge usa el mismo motor.
- **Perfil `lento`:** limita la CPU ×4 y la red a 4G con 150 ms de latencia. Sirve para que los saltos que dependen de la velocidad del equipo aparezcan también en una máquina rápida.

```powershell
git worktree add ..\eia-w14-antes w14-antes
node tools/medir_web.mjs --version antes --raiz ..\eia-w14-antes
node tools/medir_web.mjs --version despues --anexar
node tools/medir_web.mjs --fuentes --paginas index --anchos 1366    # diagnóstico: qué elementos se desplazan
```

## Archivos

- [`S14_mediciones_repeticiones_PRUEBA_TECNICA_BOT.csv`](S14_mediciones_repeticiones_PRUEBA_TECNICA_BOT.csv): una fila por versión, perfil, página, ancho y repetición.
- [`S14_mediciones_antes_despues_PRUEBA_TECNICA_BOT.csv`](S14_mediciones_antes_despues_PRUEBA_TECNICA_BOT.csv): el resumen, con la mediana de las 3 repeticiones.

## Antes: commit de partida `5619db6` (etiqueta `w14-antes`)

| Ancho | CLS mediano de las 16 páginas | Páginas con CLS > 0,25 | Páginas con CLS ≤ 0,10 | Desborde |
|---|---|---|---|---|
| 1366 px | **0,684** | 16 de 16 | 0 | 0 px (también a 768 y 360) |
| 390 px | **0,764** | 16 de 16 | 0 | 0 px |

- **Coincide con la auditoría del docente:** él midió en su equipo 0,74 / 0,95, con 16 de 16 páginas por encima de 0,25.
- **Tres peores páginas:** Configuración (1,087 a 390 px), Backtesting (1,000) y Trading (1,000).
- **Objetivos menores de 24 px:** hasta 52 en el Dashboard a 390 px.
- **axe:** una regla con un nodo en Dashboard, Ayuda y Acerca de.
- **LCP:** ≤ 1,3 s en todas las páginas.

**Causas, diagnosticadas con `--fuentes` en el código:**
1. el shell (barra lateral, barra superior y cinta) se construye después de descargar `locales/index.json`, cuando la página ya se pintó;
2. durante la carga, `main.cargando` oculta todo el contenido salvo el título y lo muestra de golpe al terminar;
3. el esqueleto se inserta a los 150 ms y se quita al llegar los datos;
4. la cinta, el aviso de simulación y la franja del recorrido entran dentro del flujo, después de pintar.

## Después: T-121 (estabilidad visual)

Mismo método, equipo y red; 3 repeticiones por página y ancho, mediana.

| Perfil | Ancho | CLS mediano de las 16 páginas | Páginas con CLS ≤ 0,10 | LCP mediano | Objetivos < 24 px (máximo) | Desborde |
|---|---|---|---|---|---|---|
| local | 1366 px | **0,000** (antes 0,684) | **16 de 16** (antes 0) | 392 ms (antes 370) | **0** (antes 21) | 0 px (también a 768 y 360) |
| local | 390 px | **0,000** (antes 0,764) | **16 de 16** (antes 0) | 370 ms (antes 308) | **0** (antes 52) | 0 px |
| lento | 1366 px | **0,000** (antes 0,236) | **16 de 16** (antes 0) | 4302 ms (antes 4398) | **0** (antes 21) | 0 px |
| lento | 390 px | **0,000** (antes 0,328) | **16 de 16** (antes 0) | 4074 ms (antes 3574) | **0** (antes 52) | 0 px |

- **CLS:** 0 en las 16 páginas, en los dos anchos y en los dos perfiles, en cada una de las 3 repeticiones. Ya no hay
  «tres peores páginas» de CLS; ninguna se desplaza.
- **LCP (perfil local):** ≤ 1,3 s en todas las páginas (meta ≤ 2,5 s). Las tres más lentas son Optimizador a 1366 px
  (1288 ms), Regresión a 390 px (1252 ms) y Dashboard a 1366 px (1220 ms): las tres esperan un gráfico de ECharts.
- **LCP (perfil lento):** sigue por encima de 2,5 s en 14 y 13 páginas, igual que antes (14 y 12). Es un perfil de
  estrés (CPU ×4, 1,6 Mbps, 150 ms) que el docente no usa; el LCP lo marca el gráfico o la tabla que llegan con los
  JSON, y T-121 no cambia cuánto se descarga ni cuánto se calcula. Las tres más lentas: Dashboard a 1366 px (7964 ms),
  Optimizador a 390 px (7872 ms) y Regresión a 390 px (7864 ms).
- **Errores JS y recursos fallidos:** 0 en todas las páginas.
- **axe:** queda una regla moderada (`landmark-unique`) en Ayuda y Acerca de: la sección y la tabla desplazable que
  contiene tienen el mismo nombre. La del Dashboard desapareció. Se corrige en T-122.

**Qué se corrigió** (detalle en `tests/unit/estabilidad.test.mjs`, que protege cada causa):
1. `js/common.js` se carga al inicio del `<body>` y `montarShellTemprano()` inserta la barra lateral, la barra
   superior y la cinta antes de que el navegador analice `<main>`; los rótulos quedan vacíos hasta que llega el
   diccionario, con la misma geometría;
2. la primera carga deja el contenido **invisible en su lugar** (`html.carga-inicial` + `visibility: hidden`) en
   vez de sacarlo del flujo con `display: none`, y termina siempre (al pintar el módulo, con error o a los 10 s);
3. ya no se inserta ni se quita un esqueleto aparte: cada contenedor reserva su alto y brilla en su sitio;
4. la cinta tiene alto fijo, el aviso de simulación tiene su hueco en el HTML, `main` ocupa al menos la ventana (el
   pie empieza fuera de la vista), la barra de desplazamiento tiene su espacio reservado (`scrollbar-gutter`) y la
   franja del recorrido es un aviso flotante;
5. objetivos de 24 px: casillas y radios de 1,5 rem y enlaces de tabla que no se parten letra a letra.

## Final: la versión entregada (T-121 a T-127)

Misma medición después de todo W14 (rutas, vigilancia, Recomendaciones, aceleradores, glosario y PWA), con las
**17 páginas** de la barra lateral (se sumó Recomendaciones). Perfil local, 3 repeticiones, mediana.

| Perfil | Ancho | CLS mediano | Páginas con CLS ≤ 0,10 | LCP mediano | LCP máximo | Objetivos < 24 px (máx.) | Con manifiesto |
|---|---|---|---|---|---|---|---|
| local | 1366 px | **0,000** | **17 de 17** | 428 ms | 1940 ms | **0** | 17 de 17 |
| local | 390 px | **0,000** | **17 de 17** | 396 ms | 1528 ms | **0** | 17 de 17 |

- **CLS 0** en las 17 páginas y en cada repetición: la meta de la Spec (≤ 0,10 en las tres peores) se cumple con margen.
- **LCP ≤ 2,5 s** en todas; las más lentas esperan un gráfico de ECharts: regresion a 1366 px (1940 ms), optimizador a 1366 px (1572 ms), regresion a 390 px (1528 ms).
- **PWA detectada:** manifiesto en todas las páginas y service worker registrado (columnas `manifest` y `sw`).
- **axe:** sin violaciones; **errores JS:** 0; **desborde:** 0 a 360, 768 y 1366 px.
- El análisis completo, con figuras por página y la comparación con la auditoría del docente, está en el notebook
  ejecutado [`notebooks/S14_EquipoA_rendimiento_antes_despues.ipynb`](../../notebooks/S14_EquipoA_rendimiento_antes_despues.ipynb).

## Proyecto final (Semana 15): correcciones de la evaluación (T-133)

Medición antes y después de corregir los 13 hallazgos de la evaluación heurística y WCAG 2.2
([`docs/evaluacion/S15_evaluacion_heuristica_WCAG.md`](../evaluacion/S15_evaluacion_heuristica_WCAG.md)), en el formato
largo de la plantilla del docente (`pagina,metrica,repeticion,antes,despues,unidad,fecha,equipo_y_red`).

- **Antes:** `main` en `e614035`, que sirve el mismo sitio que el commit evaluado (`3225bfb`), en un worktree aparte.
  **Después:** la rama de T-133. Mismo equipo, mismo servidor local y mismo navegador (Microsoft Edge sin ventana).
- **3 repeticiones** por medida, cada una en un contexto limpio, y la **mediana**. En S15, axe se corre en las tres
  repeticiones (en S14, solo en la primera).
- Son pruebas técnicas de laboratorio (`PRUEBA_TECNICA_BOT`): miden el sitio, no a personas.

```powershell
git worktree add --detach ..\EquipoA_T133_antes e614035
node tools/evaluacion/medir_hallazgos_s15.mjs --antes ..\EquipoA_T133_antes
node tools/medir_web.mjs --serie S15 --version antes --raiz ..\EquipoA_T133_antes --paginas index,activo,comparador,watchlist,trading,ordenes,clasificacion,regresion,recomendaciones
node tools/medir_web.mjs --serie S15 --version despues --anexar --plantilla-docente --paginas index,activo,comparador,watchlist,trading,ordenes,clasificacion,regresion,recomendaciones
python tools/evaluacion/resumen_mediciones_s15.py
```

**Archivos:**

- [`S15_mediciones_hallazgos_PRUEBA_TECNICA_BOT.csv`](S15_mediciones_hallazgos_PRUEBA_TECNICA_BOT.csv): la métrica propia
  de cada hallazgo (`tools/evaluacion/medir_hallazgos_s15.mjs`), una fila por repetición.
- [`S15_mediciones_antes_despues_PRUEBA_TECNICA_BOT.csv`](S15_mediciones_antes_despues_PRUEBA_TECNICA_BOT.csv): CLS, LCP,
  transferido, objetivos menores de 24 px, axe y desborde de las 9 páginas afectadas, a 1366 y 390 px, una fila por
  repetición (`tools/medir_web.mjs --serie S15 --plantilla-docente`).
- [`S15_mediciones_repeticiones_PRUEBA_TECNICA_BOT.csv`](S15_mediciones_repeticiones_PRUEBA_TECNICA_BOT.csv) y
  [`S15_mediciones_resumen_PRUEBA_TECNICA_BOT.csv`](S15_mediciones_resumen_PRUEBA_TECNICA_BOT.csv): las mismas corridas en
  el formato de S14.
- [`S15_resumen_medianas_PRUEBA_TECNICA_BOT.csv`](S15_resumen_medianas_PRUEBA_TECNICA_BOT.csv): medianas, diferencia y
  porcentaje de cambio, recalculados desde los dos primeros por
  [`tools/evaluacion/resumen_mediciones_s15.py`](../../tools/evaluacion/resumen_mediciones_s15.py) (prompt P06). Las
  tablas de abajo salen de ese archivo.

### Métrica de cada hallazgo

| Hallazgo | Página | Métrica | Antes | Después | Diferencia | Cambio |
|---|---|---|---|---|---|---|
| H-01 | index.html | Nodos con la regla de axe scrollable-region-focusable, con «reducir movimiento» (1366 px, nodos) | 1 | 0 | -1 | −100 % |
| H-02 | index.html | Alto de la pestaña «Gráfico» enfocada que tapa la franja «¿Primera vez aquí?» (1366 px, px) | 40 | 0 | -40 | −100 % |
| H-03 | trading.html | Alto de «Enviar orden» enfocado que tapa la franja «SIMULACIÓN» (390 px, px) | 14 | 0 | -14 | −100 % |
| H-04 | index.html | Enlaces de la barra lateral que le dicen al lector de pantalla que el módulo usa modelos de IA (1366 px, enlaces) | 0 | 6 | 6 | — |
| H-05 | activo.html | Tiempo hasta que Detalle de activo muestra su contenido (fin de la carga inicial) (1366 px, ms) | 1418 | 1399 | -19 | −1,3 % |
| H-05 | activo.html | LCP de Detalle de activo (1366 px, ms) | 932 | 1404 | 472 | +50,6 % |
| H-07 | trading.html | El error de efectivo insuficiente dice cuántas acciones sí alcanzan (1 = sí, 0 = no) (1366 px, sí/no) | 0 | 1 | 1 | — |
| H-06 | recomendaciones.html | Tarjetas que se recorren para revisar solo las recomendaciones BAJA (1366 px, tarjetas) | 26 | 14 | -12 | −46,2 % |
| H-08 | index.html | Desborde horizontal de la tabla del universo (1366 px, px) | 247 | 0 | -247 | −100 % |
| H-09 | watchlist.html | Desnivel entre los rótulos de «Nueva alerta» (Activo, Condición y Umbral) (1366 px, px) | 59 | 0 | -59 | −100 % |
| H-09 | trading.html | Desnivel entre los rótulos de la orden con el error de cantidad a la vista (1366 px, px) | 43 | 0 | -43 | −100 % |
| H-10 | ordenes.html | Grosor del contorno de foco en «Desde» con el foco en su segundo segmento (el mes) (1366 px, px) | 0 | 3 | 3 | — |
| H-11 | clasificacion.html | Códigos de pauta de la ficha de la IA con su explicación en la página (1366 px, códigos) | 0 | 5 | 5 | — |
| H-12 | index.html | Botones de datos (DataLab y Reales Yahoo) con descripción accesible (1366 px, botones) | 0 | 2 | 2 | — |
| H-13 | regresion.html | Desborde horizontal del documento a 320 px con el espaciado de texto de la técnica C36 (320 px, px) | 50 | 0 | -50 | −100 % |

### Rendimiento de las páginas afectadas

| Página | Ancho | CLS | LCP (ms) | Cambio del LCP | Transferido (KB) | Nodos con violaciones de axe | Desborde (px) |
|---|---|---|---|---|---|---|---|
| index.html | 1366 px | 0 → 0 | 1208 → 1056 | −12,6 % | 889 → 898 | 0 → 0 | 0 → 0 |
| index.html | 390 px | 0 → 0 | 700 → 700 | +0 % | 889 → 898 | 0 → 0 | 0 → 0 |
| activo.html | 1366 px | 0 → 0 | 716 → 1064 | +48,6 % | 1090 → 1099 | 0 → 0 | 0 → 0 |
| activo.html | 390 px | 0 → 0 | 752 → 732 | −2,7 % | 1090 → 1099 | 0 → 0 | 0 → 0 |
| comparador.html | 1366 px | 0 → 0 | 744 → 764 | +2,7 % | 784 → 793 | 0 → 0 | 0 → 0 |
| comparador.html | 390 px | 0 → 0 | 780 → 768 | −1,5 % | 784 → 793 | 0 → 0 | 0 → 0 |
| watchlist.html | 1366 px | 0 → 0 | 464 → 448 | −3,4 % | 502 → 511 | 0 → 0 | 0 → 0 |
| watchlist.html | 390 px | 0 → 0 | 444 → 460 | +3,6 % | 502 → 511 | 0 → 0 | 0 → 0 |
| trading.html | 1366 px | 0 → 0 | 136 → 140 | +2,9 % | 408 → 417 | 0 → 0 | 0 → 0 |
| trading.html | 390 px | 0 → 0 | 140 → 140 | +0 % | 408 → 417 | 0 → 0 | 0 → 0 |
| ordenes.html | 1366 px | 0 → 0 | 148 → 140 | −5,4 % | 400 → 409 | 0 → 0 | 0 → 0 |
| ordenes.html | 390 px | 0 → 0 | 140 → 120 | −14,3 % | 400 → 409 | 0 → 0 | 0 → 0 |
| clasificacion.html | 1366 px | 0 → 0 | 524 → 556 | +6,1 % | 460 → 468 | 0 → 0 | 0 → 0 |
| clasificacion.html | 390 px | 0 → 0 | 480 → 492 | +2,5 % | 460 → 468 | 0 → 0 | 0 → 0 |
| regresion.html | 1366 px | 0 → 0 | 1256 → 1324 | +5,4 % | 921 → 930 | 0 → 0 | 0 → 0 |
| regresion.html | 390 px | 0 → 0 | 1356 → 1220 | −10 % | 921 → 930 | 0 → 0 | 0 → 0 |
| recomendaciones.html | 1366 px | 0 → 0 | 476 → 460 | −3,4 % | 600 → 611 | 0 → 0 | 0 → 0 |
| recomendaciones.html | 390 px | 0 → 0 | 516 → 464 | −10,1 % | 600 → 611 | 0 → 0 | 0 → 0 |

- **CLS:** 0 en las 9 páginas, antes y después, en los dos anchos.
- **LCP:** todas las páginas quedan por debajo de 2,5 s; la más lenta es regresion.html a 1366 px (1324 ms), que espera un gráfico de ECharts.
- **axe, desborde y objetivos menores de 24 px:** 0 nodos con violaciones, 0 px de desborde y 0 objetivos después de las correcciones.
- **Transferido:** entre 8 y 11 KB más por página: el código nuevo de las correcciones (`js/common.js`, `css/styles.css` y los diccionarios).
- **El LCP de Detalle de activo a 1366 px (716 → 1064 ms) no indica una página más lenta.** Mientras dura la carga inicial, el CSS oculta `main` salvo el título y el subtítulo (`html.carga-inicial`). Antes, el LCP marcaba ese subtítulo; ahora marca la nota de volatilidad y beta de H-05, el bloque de texto más grande, que se ve junto con el resto del contenido. El tiempo hasta que la página muestra su contenido casi no cambia: 1418 → 1399 ms (mediana de H-05, en otra corrida; su LCP: 932 → 1404 ms). A 390 px la nota no es el elemento más grande y el LCP no cambia (752 → 732 ms).
- Las demás diferencias de LCP van en las dos direcciones (de −152 a +68 ms). Entre la repetición más rápida y la más lenta de una misma serie (página, ancho y versión) hay hasta 1044 ms (mediana: 40 ms), así que con 3 repeticiones esas diferencias no se distinguen de la variación del equipo.

## Proyecto final (Semana 15): medición final (T-137)

La versión que se entrega, con el mismo método de T-133: las 18 páginas de la barra lateral a 1366 px y 390 px, 3 repeticiones en
un contexto limpio cada una y la mediana, axe en las 3. Sitio servido en local, msedge 158.0.4370.61 sin ventana, el 2026-12-08.
Son pruebas técnicas de laboratorio (`PRUEBA_TECNICA_BOT`), no datos de personas.

```powershell
node tools/medir_web.mjs --serie S15 --version final --anexar
```

Las filas tienen la versión `final` en
[`S15_mediciones_repeticiones_PRUEBA_TECNICA_BOT.csv`](S15_mediciones_repeticiones_PRUEBA_TECNICA_BOT.csv) y
[`S15_mediciones_resumen_PRUEBA_TECNICA_BOT.csv`](S15_mediciones_resumen_PRUEBA_TECNICA_BOT.csv). `tests/unit/repositorio.test.mjs`
comprueba que la tabla de abajo sale de esas filas.

### Medición final por página

LCP y CLS: mediana de las 3 repeticiones. Las demás columnas: el peor valor de las 3 repeticiones y los dos anchos (el desborde,
también a 360 y 768 px).

| Página | LCP 1366 px (ms) | LCP 390 px (ms) | CLS 1366 px | CLS 390 px | Nodos con violaciones de axe | Objetivos < 24 px | Desborde (px) | Errores JS / recursos |
|---|---|---|---|---|---|---|---|---|
| index.html | 1536 | 1040 | 0 | 0 | 0 | 0 | 0 | 0 / 0 |
| activo.html | 1512 | 1056 | 0 | 0 | 0 | 0 | 0 | 0 / 0 |
| comparador.html | 1040 | 1084 | 0 | 0 | 0 | 0 | 0 | 0 / 0 |
| watchlist.html | 456 | 468 | 0 | 0 | 0 | 0 | 0 | 0 / 0 |
| ordenes.html | 140 | 140 | 0 | 0 | 0 | 0 | 0 | 0 / 0 |
| clasificacion.html | 520 | 508 | 0 | 0 | 0 | 0 | 0 | 0 / 0 |
| regresion.html | 1492 | 1512 | 0 | 0 | 0 | 0 | 0 | 0 / 0 |
| recomendaciones.html | 436 | 452 | 0 | 0 | 0 | 0 | 0 | 0 / 0 |
| optimizador.html | 1512 | 1468 | 0 | 0 | 0 | 0 | 0 | 0 / 0 |
| portafolios.html | 1420 | 1424 | 0 | 0 | 0 | 0 | 0 | 0 / 0 |
| backtesting.html | 1540 | 1512 | 0 | 0 | 0 | 0 | 0 | 0 / 0 |
| trading.html | 136 | 128 | 0 | 0 | 0 | 0 | 0 | 0 / 0 |
| leaderboard.html | 392 | 408 | 0 | 0 | 0 | 0 | 0 | 0 / 0 |
| perfil.html | 124 | 124 | 0 | 0 | 0 | 0 | 0 | 0 / 0 |
| configuracion.html | 544 | 576 | 0 | 0 | 0 | 0 | 0 | 0 / 0 |
| ayuda.html | 436 | 424 | 0 | 0 | 0 | 0 | 0 | 0 / 0 |
| acerca.html | 400 | 392 | 0 | 0 | 0 | 0 | 0 | 0 / 0 |
| como-funciona.html | 444 | 452 | 0 | 0 | 0 | 0 | 0 | 0 / 0 |

- **CLS:** 0 en las 18 páginas y los dos anchos.
- **LCP:** todas por debajo de 2,5 s. Las más lentas esperan un gráfico de ECharts: backtesting.html, index.html, activo.html; la más alta es backtesting.html a 1366 px (1540 ms).
- **axe, objetivos y desborde:** 0 nodos con violaciones, 0 objetivos menores de 24 px y 0 px de desborde en todas. **Errores de JavaScript y recursos fallidos:** ninguno.
- **Variación del equipo:** entre la repetición más rápida y la más lenta de una misma serie (página y ancho) hay hasta 1028 ms (index.html a 1366 px: 2524, 1536, 1496 ms; la primera medición de la corrida) y una mediana de 40 ms. Por eso las diferencias con T-133 en páginas que no cambiaron no indican una página más lenta.
- El sitio publicado, con su red y su service worker, se auditó aparte: [`docs/web/S15_auditoria_sitio_publicado.md`](../web/S15_auditoria_sitio_publicado.md).
