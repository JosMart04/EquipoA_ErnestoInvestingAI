# Evaluación heurística y WCAG 2.2 — Proyecto final (Semana 15, línea A)

Evaluación del sitio **Ernesto Investing AI** para el Lab 15 (temas T10–T12: evaluación heurística, severidad y
accesibilidad). **Es una evaluación asistida por IA, no hecha por personas:** la hizo Claude Code (Opus 5.5) a pedido del
Equipo A el 7-dic-2026 (decisión D-31), y el equipo la revisa. Cada hallazgo se reprodujo en el sitio antes de incluirlo y
tiene su captura. Lo que solo pueden confirmar personas reales está separado al final.

- **Versión evaluada:** commit `3225bfb` (el mismo contenido que `main` en `673852b`, después del PR #64), servida en
  local con `python -m http.server`.
- **Hallazgos en el formato de la plantilla del docente:** [`S15_hallazgos_evaluacion_IA.csv`](S15_hallazgos_evaluacion_IA.csv)
  (columnas `id,modulo,metodo,heuristica_o_criterio,descripcion,severidad_0_4,evidencia,correccion,verificado`).
- **Barrido automático:** [`datos/S15_barrido_wcag_PRUEBA_TECNICA_BOT.csv`](datos/S15_barrido_wcag_PRUEBA_TECNICA_BOT.csv)
  (una fila por combinación) y el detalle en `.json`. Rotulado `PRUEBA_TECNICA_BOT`: es una prueba técnica de laboratorio.
- **Capturas:** [`capturas/`](capturas/): `H-xx_antes.png` (al evaluar) y `H-xx_despues.png` (al corregir, en T-133).
- **Estado:** los 13 hallazgos están corregidos, cada uno con su prueba y su medición antes/después (T-133). Si el nombre «DataLab» (H-12) se entiende, solo lo confirma una prueba con personas. Ver [Correcciones](#correcciones-t-133).

## Resumen

1. Se evaluaron las 17 páginas y la 404 en DataLab y Reales Yahoo, en es-PE, en-US y ar-EG, a 1366 y 390 px (216 combinaciones).
2. Hay 13 hallazgos: ninguno mayor ni catastrófico (severidad 3–4), cinco menores (2) y ocho estéticos (1).
3. Los menores: foco tapado por la franja del recorrido, la ★ ambigua de la barra lateral, una volatilidad del Dashboard sin fuente que no coincide con la del Comparador, 26 recomendaciones sin filtro y el nombre «DataLab» sin explicación.
4. axe-core solo encontró una regla (la cinta de cotizaciones); no hay problemas de contraste, objetivos menores de 24 px, desborde ni errores de JavaScript.
5. H-12 y la comprensión de «p10–p90», «Fuerza» y la ficha de la IA requieren personas reales; esta evaluación no las reemplaza.

## Método

Se combinaron tres pasadas; las dos primeras encuentran problemas y la tercera los confirma.

1. **Barrido automático de WCAG 2.2 AA** con [`tools/evaluacion/evaluar_wcag.mjs`](../../tools/evaluacion/evaluar_wcag.mjs),
   en Microsoft Edge (Chromium) con Playwright, perfil limpio, «reducir movimiento» y hora fija (viernes 20-nov-2026,
   10:30 en Nueva York). Por cada combinación de página × modo × idioma × ancho mide:

   | Criterio | Qué se mide |
   |---|---|
   | Varios (A y AA) | axe-core 4.14.1 con las etiquetas `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` y `wcag22aa`; en es-PE y DataLab, también en tema oscuro (contraste 1.4.3 y 1.4.11) |
   | 3.1.1, 2.4.2, 1.3.1, 2.4.1 | `lang` y `dir` del documento, título, un solo `h1` y «Saltar al contenido» como primer elemento enfocable |
   | 1.4.10 | Desborde horizontal a 1366 y 390 px; desde 1366 px, también a 320 px |
   | 1.4.12 | Con el estilo de la técnica C36 (interlineado 1,5; letras 0,12 em; palabras 0,16 em; párrafos 2 em): texto recortado y desborde a 320 px |
   | 2.5.8 | Objetivos menores de 24 × 24 px sin el espacio que pide la excepción (los enlaces dentro de un texto no cuentan) |
   | 2.4.7 y 2.4.11 | En es-PE y DataLab, los primeros 40 Tab: si el foco tiene contorno o sombra visible y si una capa fija lo tapa por completo |
   | Estabilidad | Errores de JavaScript y respuestas HTTP ≥ 400 |

2. **Inspección heurística** con las 10 heurísticas de Nielsen: el evaluador recorrió las 18 páginas en los dos modos, a
   1366 y 390 px, con capturas de página completa y con teclado, y completó las tareas principales de cada módulo (ver un
   activo, comparar, aceptar una recomendación, crear una alerta, enviar una orden simulada, revisar el historial).

3. **Reproducción y evidencia** con [`tools/evaluacion/capturas_s15.mjs`](../../tools/evaluacion/capturas_s15.mjs): cada
   hallazgo se reproduce desde un perfil limpio y se fotografía (`--version antes`). La misma herramienta toma la captura
   «después» en T-133. Un hallazgo que no se pudo reproducir no entró en la lista.

**Severidad** (escala de Nielsen): 0 no es un problema de usabilidad · 1 estético, se corrige si hay tiempo · 2 menor,
prioridad baja · 3 mayor, prioridad alta · 4 catastrófico, se corrige antes de publicar. Se asignó por frecuencia,
impacto y persistencia del problema.

## Resultados del barrido automático

216 combinaciones: 18 páginas × 2 modos × 3 idiomas × 2 anchos.

| Comprobación | Resultado |
|---|---|
| axe-core, tema claro | 1 regla en las 216: `scrollable-region-focusable` en `.cinta-ventana` (→ H-01) |
| axe-core, tema oscuro (36 combinaciones) | La misma regla; ningún problema de contraste |
| `lang` y `dir` | Correctos en las 216 (`ar-EG` con `dir="rtl"`) |
| Un solo `h1` y «Saltar al contenido» primero | Sí en las 216 |
| Desborde horizontal a 1366 y 390 px | 0 px en las 216 |
| Reflujo a 320 px | 0 px en las 18 páginas |
| Reflujo a 320 px con el espaciado C36 | 0 px en 17 páginas; 50 px en Regresión (→ H-13) |
| Texto recortado con el espaciado C36 | Ninguno |
| Objetivos menores de 24 px | Ninguno |
| Foco sin indicador visible | Solo `#f-desde` y `#f-hasta` en Historial de órdenes (→ H-10) |
| Foco tapado por completo | Ninguno en el barrido, que corre con el recorrido ya visto; con el recorrido ofrecido sí (→ H-02, por inspección) |
| Errores de JavaScript y recursos fallidos | 0 y 0 |

## Hallazgos, de mayor a menor severidad

La descripción completa, la evidencia y la corrección están en el CSV; aquí, el resumen.

| ID | Sev. | Dónde | Heurística o criterio | Problema | Corrección propuesta | Evidencia |
|---|---|---|---|---|---|---|
| H-02 | 2 | Dashboard (primera visita) | WCAG 2.4.11 Foco no tapado | La franja fija «¿Primera vez aquí?» tapa por completo la pestaña «Gráfico» enfocada | Reservar el alto de la franja con `scroll-padding-bottom` mientras está visible | [H-02](capturas/H-02_antes.png) |
| H-04 | 2 | Barra lateral | Nielsen 4; WCAG 1.3.1 | Una ★ sin leyenda y oculta al lector marca seis módulos; en el resto del sitio la estrella significa «watchlist» | Insignia de texto «IA», traducida y leída por el lector | [H-04](capturas/H-04_antes.png) |
| H-05 | 2 | Dashboard y Detalle frente a Comparador | Nielsen 4 y 1 | AAPL: volatilidad 28,9 % y beta 1,04 en el Dashboard; 30,9 % y 0,99 en el Comparador (1 año). El Comparador dice cómo calcula; el Dashboard no dice que su cifra es el parámetro del escenario | Decir el origen según el modo y avisar en el Comparador que puede diferir | [H-05a](capturas/H-05a_antes.png), [H-05b](capturas/H-05b_antes.png) |
| H-06 | 2 | Recomendaciones | Nielsen 7 | 26 tarjetas en una sola lista, sin filtro por señal ni por watchlist | Filtros ▲ SUBE / ▼ BAJA y «Solo mi watchlist», con el estado en la URL | [H-06](capturas/H-06_antes.png) |
| H-12 | 2 (provisional) | Barra superior | Nielsen 2 | El botón «DataLab» no dice que son los datos sintéticos del curso | Descripción en el botón: «Datos sintéticos del curso» / «Precios reales de Yahoo Finance» | [H-12](capturas/H-12_antes.png) |
| H-01 | 1 | Cinta de cotizaciones (todas las páginas) | WCAG 2.1.1 y 4.1.2 | Con «reducir movimiento» la cinta se desplaza a mano, pero su contenedor no tiene `tabindex` ni nombre | `tabindex="0"`, `role="group"` y nombre | [H-01](capturas/H-01_antes.png) |
| H-03 | 1 | Trading, Historial y Leaderboard a 390 px | WCAG 2.4.11 (tapado parcial) | La franja «SIMULACIÓN» (78 px) es más alta que el margen al enfocar (64 px): «Enviar orden» queda medio tapado | Margen igual al alto de la franja cuando está en la página | [H-03](capturas/H-03_antes.png) |
| H-07 | 1 | Trading | Nielsen 9 | El error «No te alcanza el efectivo» no dice cuántas acciones sí alcanzan | Agregar la cantidad máxima al mensaje | [H-07](capturas/H-07_antes.png) |
| H-08 | 1 | Dashboard a 1366 px | Nielsen 8 | La tabla del universo no cabe y los enlaces «Ver el detalle de…» quedan cortados en el borde | Enlace corto «Detalle» con el nombre accesible completo | [H-08](capturas/H-08_antes.png) |
| H-09 | 1 | Watchlist (alertas) y Trading | Nielsen 8 | En los formularios en fila, una ayuda o un error debajo de un campo desalinea los rótulos | Alinear los campos por arriba | [H-09](capturas/H-09_antes.png) |
| H-10 | 1 | Historial de órdenes (y fechas del Dashboard) | WCAG 2.4.7 | Al pasar con Tab del día al mes, el campo de fecha pierde el anillo de foco del sitio (en el día sí se ve) | `:focus-within` con el mismo contorno | [H-10](capturas/H-10_antes.png) |
| H-11 | 1 | Fichas de la IA | Nielsen 2 | Los códigos G1, G2, G11, G17 y G10 no se explican | `abbr` con la pauta y una nota: pautas de Amershi et al. (2019) | [H-11](capturas/H-11_antes.png) |
| H-13 | 1 | Regresión | WCAG 1.4.10 y 1.4.12 | A 320 px con el espaciado C36, la tabla de comprobaciones desplaza la página 50 px a lo ancho | Envolverla en el contenedor desplazable del sitio, como las demás tablas | [H-13](capturas/H-13_antes.png) |

### Por heurística de Nielsen

| Heurística | Hallazgos |
|---|---|
| 1 Visibilidad del estado del sistema | H-05 |
| 2 Coincidencia entre el sistema y el mundo real | H-11, H-12 |
| 3 Control y libertad del usuario | Sin hallazgos en esta pasada |
| 4 Consistencia y estándares | H-04, H-05 |
| 5 Prevención de errores | Sin hallazgos en esta pasada (la orden simulada pide confirmación) |
| 6 Reconocer antes que recordar | Sin hallazgos en esta pasada |
| 7 Flexibilidad y eficiencia de uso | H-06 |
| 8 Diseño estético y minimalista | H-03, H-08, H-09 |
| 9 Reconocer, diagnosticar y recuperarse de errores | H-07 |
| 10 Ayuda y documentación | Sin hallazgos en esta pasada |

«Sin hallazgos en esta pasada» no quiere decir que no haya problemas: un solo evaluador encuentra una parte de ellos, y la
literatura recomienda de tres a cinco.

## Requieren personas reales

Estos puntos dependen de cómo entiende el sitio una persona sin el curso. Un evaluador (y menos una IA que conoce el código)
no puede confirmarlos; quedan como preguntas para una prueba con personas (protocolo en
[`docs/pruebas-personas.md`](../pruebas-personas.md)).

- **H-12, el nombre «DataLab».** ¿Una persona entiende que son datos sintéticos del curso y que no son precios reales? La
  severidad 2 es provisional; la corrección (una descripción en el botón) se hace igual, porque es barata.
- **«p10–p90» y «Fuerza» en Recomendaciones.** ¿Se entiende que la banda p10–p90 va del modelo más pesimista al más
  optimista sin contar los extremos, y que la «Fuerza» dice cuántas señales coinciden, no qué tan probable es que el precio
  suba? Sin severidad asignada.
- **La ficha «Qué tan bien lo hace».** ¿Se lee como una advertencia sobre el modelo o como una garantía? Sin severidad asignada.
- **El modelo mental de DataLab frente a Reales Yahoo** (matriz de Norman): sigue «sin evidencia», como en la Semana 14.

## No verificable en esta evaluación

- **H-01 en otros navegadores:** se probó en Edge (Chromium), que enfoca solo los contenedores desplazables. En Safari y
  Firefox no se comprobó si la cinta se puede desplazar con el teclado.
- **Lectores de pantalla reales** (NVDA, JAWS, VoiceOver, TalkBack): solo se revisó el árbol de accesibilidad y los nombres
  que calcula el navegador.
- **Zoom del navegador al 200 % y al 400 %:** se aproximó con el reflujo a 320 px, que es lo que pide 1.4.10.

## Lo que se comprobó y está bien

- Contraste suficiente en claro y oscuro según axe; ningún objetivo menor de 24 px; ningún desborde a 390 px.
- `lang` y `dir` correctos en los tres idiomas; ar-EG se ve de derecha a izquierda.
- Un solo `h1` y «Saltar al contenido» primero en todas las páginas.
- Ningún error de JavaScript ni recurso fallido en las 216 combinaciones.
- Trading valida la orden con el error junto al campo y `aria-invalid` (ver H-07: el problema es lo que dice el mensaje,
  no cómo se muestra).
- En la inspección, la versión en inglés no mostró textos en español en ninguno de los dos modos.

## Limitaciones

- **Evaluación asistida por IA.** La IA conoce el código, así que tiende a ver los problemas técnicos y a no ver los de
  comprensión. Por eso las preguntas de comprensión van aparte, sin severidad afirmada.
- **Un solo evaluador.** Las heurísticas de Nielsen recomiendan de tres a cinco evaluadores independientes.
- **Herramientas automáticas.** axe-core detecta una parte de los problemas de WCAG; el resto se revisó a mano.
- **Un navegador.** Edge (Chromium) en Windows 11; no se probaron Firefox, Safari ni dispositivos móviles reales (el ancho
  de 390 px se simuló).

## Cómo reproducirla

Desde la raíz del repositorio, con las dependencias de `tests/` instaladas (`cd tests; npm ci`):

```powershell
node tools/evaluacion/evaluar_wcag.mjs
node tools/evaluacion/capturas_s15.mjs --version antes
node tools/evaluacion/hallazgos_s15.mjs
```

- El barrido tarda varios minutos. Se puede acotar con `--paginas index,regresion --modos profesor --idiomas es-PE --anchos 390`.
- Para evaluar otra versión del sitio (por ejemplo, la etiqueta `w15-antes`), agrega `--raiz <carpeta>` a las dos primeras.
- Los hallazgos viven en `tools/evaluacion/hallazgos_s15.mjs`; el CSV se regenera desde ahí.

## Correcciones (T-133)

Los 13 hallazgos están corregidos. Cada corrección tiene una prueba que falla si el problema vuelve:

- un caso por hallazgo en [`tests/e2e/evaluacion.spec.mjs`](../../tests/e2e/evaluacion.spec.mjs) (Playwright, con el sitio servido en local, en escritorio y en el celular, en claro y en oscuro);
- los invariantes en [`tests/unit/evaluacion_s15.test.mjs`](../../tests/unit/evaluacion_s15.test.mjs), más los filtros de H-06 en `tests/unit/recomendaciones.test.mjs`.

La captura «después» se tomó con la misma herramienta, el mismo perfil y la misma hora fija que la de «antes». La columna
`verificado` del CSV dice, por hallazgo, qué prueba lo cubre y qué cambió en su métrica.

| ID | Corrección aplicada | Métrica del hallazgo (mediana de 3, antes → después) | Capturas |
|---|---|---|---|
| H-01 | Con «reducir movimiento», la cinta es una región con nombre que se enfoca y se desplaza con las flechas | Nodos con la regla de axe scrollable-region-focusable, con «reducir movimiento» (index.html, 1366 px): **1 → 0** nodos | [antes](capturas/H-01_antes.png), [después](capturas/H-01_despues.png) |
| H-02 | El documento reserva el alto de las capas fijas de abajo (`scroll-padding-bottom`); el control enfocado queda por encima de la franja | Alto de la pestaña «Gráfico» enfocada que tapa la franja «¿Primera vez aquí?» (index.html, 1366 px): **40 → 0** px | [antes](capturas/H-02_antes.png), [después](capturas/H-02_despues.png) |
| H-03 | La misma reserva cubre la franja «SIMULACIÓN» en el celular | Alto de «Enviar orden» enfocado que tapa la franja «SIMULACIÓN» (trading.html, 390 px): **14 → 0** px | [antes](capturas/H-03_antes.png), [después](capturas/H-03_despues.png) |
| H-04 | Insignia de texto «IA» en lugar de la ★; el lector oye «usa modelos de IA» como descripción | Enlaces de la barra lateral que le dicen al lector de pantalla que el módulo usa modelos de IA (index.html, 1366 px): **0 → 6** enlaces | [antes](capturas/H-04_antes.png), [después](capturas/H-04_despues.png) |
| H-05 | Nota de origen de la volatilidad y la beta según el modo (Dashboard y Detalle de activo) y aviso en el Comparador | Si la nota se entiende, solo lo confirman personas. Control de que la nota no retrasa la página:<br>Tiempo hasta que Detalle de activo muestra su contenido (fin de la carga inicial) (activo.html, 1366 px): **1418 → 1399** ms<br>LCP de Detalle de activo (activo.html, 1366 px): **932 → 1404** ms | [antes](capturas/H-05a_antes.png), [después](capturas/H-05a_despues.png) · [antes](capturas/H-05b_antes.png), [después](capturas/H-05b_despues.png) |
| H-06 | Filtros por señal (▲ SUBE, ▼ BAJA) y «Solo mi watchlist», con conteo, estado en la URL y vacío propio | Tarjetas que se recorren para revisar solo las recomendaciones BAJA (recomendaciones.html, 1366 px): **26 → 14** tarjetas | [antes](capturas/H-06_antes.png), [después](capturas/H-06_despues.png) |
| H-07 | El error dice cuántas acciones sí alcanzan (o cuántas tienes al vender) | El error de efectivo insuficiente dice cuántas acciones sí alcanzan (1 = sí, 0 = no) (trading.html, 1366 px): **0 → 1** sí/no | [antes](capturas/H-07_antes.png), [después](capturas/H-07_despues.png) |
| H-08 | Una sola columna «Ir a» con enlaces cortos apilados y una tabla más compacta | Desborde horizontal de la tabla del universo (index.html, 1366 px): **247 → 0** px | [antes](capturas/H-08_antes.png), [después](capturas/H-08_despues.png) |
| H-09 | Campos alineados por arriba y limitados al ancho de su control | Desnivel entre los rótulos de «Nueva alerta» (Activo, Condición y Umbral) (watchlist.html, 1366 px): **59 → 0** px<br>Desnivel entre los rótulos de la orden con el error de cantidad a la vista (trading.html, 1366 px): **43 → 0** px | [antes](capturas/H-09_antes.png), [después](capturas/H-09_despues.png) |
| H-10 | `input[type=date]:focus-within` con el mismo contorno que `:focus-visible` | Grosor del contorno de foco en «Desde» con el foco en su segundo segmento (el mes) (ordenes.html, 1366 px): **0 → 3** px | [antes](capturas/H-10_antes.png), [después](capturas/H-10_despues.png) |
| H-11 | Cada código es un `<abbr>` con su pauta, y la ficha cita la fuente (Amershi et al., 2019) | Códigos de pauta de la ficha de la IA con su explicación en la página (clasificacion.html, 1366 px): **0 → 5** códigos | [antes](capturas/H-11_antes.png), [después](capturas/H-11_despues.png) |
| H-12 | Descripción en los botones «DataLab» y «Reales · Yahoo» | Botones de datos (DataLab y Reales Yahoo) con descripción accesible (index.html, 1366 px): **0 → 2** botones | [antes](capturas/H-12_antes.png), [después](capturas/H-12_despues.png) |
| H-13 | La tabla va en el contenedor desplazable del sitio, como las demás | Desborde horizontal del documento a 320 px con el espaciado de texto de la técnica C36 (regresion.html, 320 px): **50 → 0** px | [antes](capturas/H-13_antes.png), [después](capturas/H-13_despues.png) |

### Cómo se midió (línea B)

- **Métrica propia de cada hallazgo:** [`tools/evaluacion/medir_hallazgos_s15.mjs`](../../tools/evaluacion/medir_hallazgos_s15.mjs)
  mide lo mismo sobre el sitio evaluado y sobre el corregido, tres veces cada uno y en un contexto limpio cada vez. Salida
  en el formato de la plantilla del docente: [`S15_mediciones_hallazgos_PRUEBA_TECNICA_BOT.csv`](../rendimiento/S15_mediciones_hallazgos_PRUEBA_TECNICA_BOT.csv).
- **Rendimiento de las páginas afectadas:** `tools/medir_web.mjs --serie S15 --plantilla-docente` (CLS, LCP, transferido,
  objetivos menores de 24 px, axe y desborde, a 1366 y 390 px, tres veces). Salida:
  [`S15_mediciones_antes_despues_PRUEBA_TECNICA_BOT.csv`](../rendimiento/S15_mediciones_antes_despues_PRUEBA_TECNICA_BOT.csv);
  el resumen está en [`docs/rendimiento/README.md`](../rendimiento/README.md#proyecto-final-semana-15-correcciones-de-la-evaluación-t-133).
- **Medianas, diferencias y porcentajes:** [`tools/evaluacion/resumen_mediciones_s15.py`](../../tools/evaluacion/resumen_mediciones_s15.py)
  los recalcula desde los dos CSV (prompt P06) y escribe
  [`S15_resumen_medianas_PRUEBA_TECNICA_BOT.csv`](../rendimiento/S15_resumen_medianas_PRUEBA_TECNICA_BOT.csv).
- **«Antes»** es `main` en `e614035`, que sirve el mismo sitio que el commit evaluado (`3225bfb`; T-132 solo agregó
  documentos y herramientas). **«Después»** es la rama de T-133. Mismo equipo, misma red local y mismo navegador.
- Son pruebas técnicas de laboratorio (`PRUEBA_TECNICA_BOT`): miden el sitio, no a personas.

### Lo que cambió respecto de la corrección propuesta

- **H-01:** `role="region"` (no `group`), y solo con «reducir movimiento». Con la animación la cinta no se desplaza a mano,
  así que no se agrega una parada de tabulación.
- **H-04:** se probó primero un `aria-label` con «Clasificación, usa modelos de IA». axe lo marcó
  (`label-content-name-mismatch`, WCAG 2.5.3): el nombre no contenía el texto visible «Clasificación IA». Quedó así: el
  nombre es el texto visible, «usa modelos de IA» llega como descripción y el tooltip dice la frase completa.
- **H-05:** la nota solo depende del modo, así que la escribe el núcleo en un solo lugar (`data-i18n-modo`) y cambia con
  el modo sin recargar. Al medir, el LCP de Detalle de activo subió. La página no se volvió más lenta: mientras dura la
  carga inicial, el CSS oculta `main` salvo el título y el subtítulo. Antes, el LCP marcaba ese subtítulo; ahora marca la
  nota, el bloque de texto más grande, que se ve junto con el resto del contenido. Por eso H-05 mide también cuándo se
  muestra el contenido: casi lo mismo antes y después (ver la fila de H-05).
- **H-08:** además de los enlaces cortos, los dos van apilados en una sola columna «Ir a» y la tabla es más compacta. Con
  Segoe UI ya cabía, pero con Verdana o DejaVu Sans (la fuente de Linux) seguía sobrando 109 px.
- **H-09:** además de alinear por arriba, cada campo mide como mucho lo que su control. A 1280 px, la ayuda de «Umbral»
  ensanchaba el campo y lo mandaba a otra fila.
- **H-10:** al medir se precisó el hallazgo. Al llegar con Tab, el anillo sí se ve en el día. Se pierde en el siguiente Tab,
  que pasa al mes dentro del mismo campo. La captura y la prueba usan ahora ese segundo segmento.

### Sigue abierto

- **H-12:** la descripción del botón está y se prueba, pero si el nombre «DataLab» confunde solo lo confirma una prueba con
  personas.
- **H-01 en Safari y Firefox**, lectores de pantalla reales y zoom del navegador: no verificables en esta evaluación (ver arriba).
