// tools/evaluacion/hallazgos_s15.mjs — escribe docs/evaluacion/S15_hallazgos_evaluacion_IA.csv con las columnas exactas de
// la plantilla del docente (26.12.04.W15.T15_plantilla_hallazgos_evaluacion.csv). Los hallazgos viven aquí, en un solo
// lugar, y el informe docs/evaluacion/S15_evaluacion_heuristica_WCAG.md los copia. Evaluación asistida por IA (Claude
// Code) y declarada: cada hallazgo se reprodujo en el sitio servido en local antes de incluirlo.
// Uso: node tools/evaluacion/hallazgos_s15.mjs [--verificado H-01=texto …]
import { writeFileSync } from "node:fs";
import { resolve, join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const COLUMNAS = ["id", "modulo", "metodo", "heuristica_o_criterio", "descripcion", "severidad_0_4", "evidencia", "correccion", "verificado"];
const N = "Heurística de Nielsen (evaluación asistida por IA)";
const W = "WCAG 2.2 AA (barrido automático + revisión)";
const PENDIENTE = "Reproducido el 7-dic-2026; corrección pendiente";

/** Severidad de Nielsen: 0 no es problema · 1 estético · 2 menor · 3 mayor · 4 catastrófico. */
export const HALLAZGOS = [
  { id: "H-01", modulo: "Núcleo: cinta de cotizaciones (todas las páginas)", metodo: W, criterio: "2.1.1 Teclado y 4.1.2 Nombre, función, valor (axe: scrollable-region-focusable)",
    descripcion: "Con «reducir movimiento» la cinta deja de moverse y se desplaza a mano, pero su contenedor no tiene tabindex ni nombre. Edge (Chromium), el navegador de la prueba, lo enfoca solo porque es un contenedor desplazable y lo anuncia sin nombre; en un navegador que no enfoque esos contenedores, la cinta no se podría desplazar con el teclado (no verificable aquí: no se probó Safari ni Firefox).",
    severidad: 1, evidencia: "capturas/H-01_antes.png; barrido: regla scrollable-region-focusable en .cinta-ventana en las 216 combinaciones (datos/S15_barrido_wcag_PRUEBA_TECNICA_BOT.csv)",
    correccion: "Con «reducir movimiento», cuando la cinta se desplaza a mano, .cinta-ventana recibe tabindex=\"0\", role=\"region\" y el nombre «Cotizaciones: desplázate con las flechas»; con la animación no se agrega una parada de tabulación",
    verificado: "Sí, 7-dic-2026: E2E y unitaria H-01 (tests/e2e/evaluacion.spec.mjs y tests/unit/evaluacion_s15.test.mjs); capturas/H-01_despues.png; axe scrollable-region-focusable con «reducir movimiento»: 1 → 0 nodos (docs/rendimiento/S15_mediciones_hallazgos_PRUEBA_TECNICA_BOT.csv). En Safari y Firefox: no verificable" },
  { id: "H-02", modulo: "Dashboard", metodo: W, criterio: "2.4.11 Foco no tapado (mínimo)",
    descripcion: "En la primera visita, la franja fija «¿Primera vez aquí?» (abajo a la derecha) tapa por completo la pestaña «Gráfico» de «Velas de AAPL» cuando se llega a ella con Tab: la persona no ve dónde está el foco.",
    severidad: 2, evidencia: "capturas/H-02_antes.png; tools/capturas_s15.mjs: «foco en #velas-tab-g · tapado en su centro por .franja-tour»",
    correccion: "El documento reserva con scroll-padding-bottom el alto de las capas fijas de abajo (--reserva-abajo, medido con ResizeObserver): el navegador deja el control enfocado por encima de la franja, y al descartarla la reserva vuelve a 0",
    verificado: "Sí, 7-dic-2026: E2E y unitaria H-02 (tests/e2e/evaluacion.spec.mjs y tests/unit/evaluacion_s15.test.mjs); capturas/H-02_despues.png; alto de la pestaña enfocada tapado por la franja: 40 → 0 px (docs/rendimiento/S15_mediciones_hallazgos_PRUEBA_TECNICA_BOT.csv)" },
  { id: "H-03", modulo: "Trading, Historial de órdenes y Leaderboard a 390 px", metodo: W, criterio: "2.4.11 Foco no tapado (se cumple el mínimo; tapado parcial) y heurística 8",
    descripcion: "La franja fija «SIMULACIÓN» mide 78 px y el margen que se deja al enfocar es de 64 px: al llegar con Tab a «Enviar orden», el botón queda medio tapado.",
    severidad: 1, evidencia: "capturas/H-03_antes.png (390 × 844, foco en «Enviar orden»); scroll-padding-bottom 64 px frente a 78 px de .franja-sim",
    correccion: "La misma reserva medida (--reserva-abajo) cubre la franja «SIMULACIÓN»; en el celular vale 4rem mientras no se mide",
    verificado: "Sí, 7-dic-2026: E2E y unitaria H-03 (tests/e2e/evaluacion.spec.mjs y tests/unit/evaluacion_s15.test.mjs); capturas/H-03_despues.png; alto de «Enviar orden» tapado por la franja a 390 px: 14 → 0 px (docs/rendimiento/S15_mediciones_hallazgos_PRUEBA_TECNICA_BOT.csv)" },
  { id: "H-04", modulo: "Barra lateral (todas las páginas)", metodo: N, criterio: "4 Consistencia y estándares; WCAG 1.3.1 Información y relaciones",
    descripcion: "Una ★ amarilla marca seis módulos (Clasificación, Regresión, Recomendaciones, Optimizador, Portafolios y Backtesting) sin leyenda, y está oculta al lector de pantalla. En la misma barra, una estrella es el ícono de «Watchlist y alertas», y en el Dashboard, Clasificación y Regresión la ★ es el botón que agrega un activo a la watchlist (el Dashboard lo dice: «La estrella lo agrega a tu watchlist»).",
    severidad: 2, evidencia: "capturas/H-04_antes.png (barra lateral y tabla del universo en la misma vista); js/common.js: <span class=\"nuevo\" aria-hidden=\"true\">★</span>",
    correccion: "La ★ se reemplaza por la insignia de texto «IA», traducida y oculta al lector; el lector oye la descripción «usa modelos de IA» (aria-describedby) y el nombre sigue siendo el texto visible (WCAG 2.5.3). El tooltip dice «Clasificación, usa modelos de IA», también con la barra plegada",
    verificado: "Sí, 7-dic-2026: E2E y unitaria H-04 (tests/e2e/evaluacion.spec.mjs y tests/unit/evaluacion_s15.test.mjs); axe sin label-content-name-mismatch; capturas/H-04_despues.png; enlaces que dicen «usa modelos de IA» al lector: 0 → 6 (docs/rendimiento/S15_mediciones_hallazgos_PRUEBA_TECNICA_BOT.csv)" },
  { id: "H-05", modulo: "Dashboard y Detalle de activo frente a Comparador", metodo: N, criterio: "4 Consistencia y estándares; 1 Visibilidad del estado",
    descripcion: "Con el mismo rótulo, AAPL tiene «Volatilidad anual» 28,9 % y «Beta» 1,04 en el Dashboard, y 30,9 % y 0,99 en el Comparador (1 año). El Comparador explica que calcula sobre los cierres del periodo elegido; el Dashboard y Detalle de activo no dicen que, en DataLab, su cifra es el parámetro del escenario del archivo del curso (10 y 13) y no una medida sobre los precios. Quien mira las dos pantallas ve dos valores distintos sin saber cuál usar.",
    severidad: 2, evidencia: "capturas/H-05a_antes.png y H-05b_antes.png; data/10_dashboard_mercado.json (28.9, 1.04) y 13 (vol_anual_estimada 0.2892); sobre data/02 salen 31,1 % y 0,99 (504 sesiones)",
    correccion: "Nota bajo la tabla del Dashboard y bajo los indicadores de Detalle de activo, según el modo (DataLab: parámetros del escenario del curso; Real: cierres del último año), pintada por el núcleo junto con el texto fijo (data-i18n-modo), que la cambia con el modo sin esperar a los JSON, y aviso en el Comparador de que sus cifras pueden no coincidir con las de esas pantallas",
    verificado: "Sí, 7-dic-2026: E2E y unitaria H-05 (tests/e2e/evaluacion.spec.mjs y tests/unit/evaluacion_s15.test.mjs); capturas/H-05a_despues.png y H-05b_despues.png; tiempo hasta que Detalle de activo muestra su contenido: 1418 → 1399 ms (la nota no retrasa la página; el LCP pasa de 932 a 1404 ms porque ahora lo marca la nota, ver docs/rendimiento/README.md) (docs/rendimiento/S15_mediciones_hallazgos_PRUEBA_TECNICA_BOT.csv). Si la nota se entiende, solo lo confirman personas" },
  { id: "H-06", modulo: "Recomendaciones", metodo: N, criterio: "7 Flexibilidad y eficiencia de uso",
    descripcion: "Las 26 tarjetas se muestran en una sola lista (unos 6.000 px a 1366 px y mucho más en el celular). Solo se filtra por estado (pendientes, aceptadas, descartadas): no se puede ver solo SUBE o solo BAJA, ni solo los activos de la watchlist.",
    severidad: 2, evidencia: "capturas/H-06_antes.png; captura de página completa de 1366 × 5975 px en la inspección",
    correccion: "Filtros por señal (todas, ▲ SUBE, ▼ BAJA) y «Solo mi watchlist», con el estado en la URL (EIA.ruta), el conteo «Se muestran n recomendaciones de total» y un vacío propio cuando los filtros no dejan tarjetas",
    verificado: "Sí, 7-dic-2026: E2E y unitarias H-06 (tests/e2e/evaluacion.spec.mjs y tests/unit/evaluacion_s15.test.mjs y tests/unit/recomendaciones.test.mjs); capturas/H-06_despues.png; tarjetas que se recorren para revisar solo las BAJA: 26 → 14 (docs/rendimiento/S15_mediciones_hallazgos_PRUEBA_TECNICA_BOT.csv)" },
  { id: "H-07", modulo: "Trading", metodo: N, criterio: "9 Ayudar a reconocer, diagnosticar y recuperarse de errores",
    descripcion: "Al pedir más acciones de las que alcanza el efectivo, el error dice «No te alcanza el efectivo para esa orden» pero no cuántas sí alcanzan; la persona tiene que calcularlo.",
    severidad: 1, evidencia: "capturas/H-07_antes.png (1000 acciones de AAPL con USD 25,000.00)",
    correccion: "El error dice el máximo («como máximo puedes comprar n»; al vender, «tienes n»), calculado con EIA.cartera.maximo, que sigue la misma regla que la validación",
    verificado: "Sí, 7-dic-2026: E2E y unitaria H-07 (tests/e2e/evaluacion.spec.mjs y tests/unit/evaluacion_s15.test.mjs); capturas/H-07_despues.png; el error dice el máximo: no → sí (docs/rendimiento/S15_mediciones_hallazgos_PRUEBA_TECNICA_BOT.csv)" },
  { id: "H-08", modulo: "Dashboard", metodo: N, criterio: "8 Diseño estético y minimalista",
    descripcion: "A 1366 px con la barra lateral abierta, la tabla del universo no cabe: hay que desplazarla en horizontal y los enlaces de la columna «Detalle» quedan cortados en el borde («Ver el detalle de BHP», «Ver el detalle de XLK»).",
    severidad: 1, evidencia: "capturas/H-08_antes.png; .tw con scrollWidth 1258 frente a clientWidth 997",
    correccion: "Una sola columna «Ir a» con los dos enlaces apilados («Detalle» y «Clasificación»), cuyos nombres contienen el texto visible y el activo («Detalle de AAPL», WCAG 2.5.3), y una tabla más compacta (letra de 0,875rem y menos relleno) que cabe también con fuentes anchas como Verdana o DejaVu Sans",
    verificado: "Sí, 7-dic-2026: E2E (con Arial / Liberation Sans) y unitaria H-08 (tests/e2e/evaluacion.spec.mjs y tests/unit/evaluacion_s15.test.mjs); capturas/H-08_despues.png; desborde de la tabla a 1366 px: 247 → 0 px (docs/rendimiento/S15_mediciones_hallazgos_PRUEBA_TECNICA_BOT.csv)" },
  { id: "H-09", modulo: "Watchlist (alertas) y Trading (nueva orden)", metodo: N, criterio: "8 Diseño estético y minimalista (alineación)",
    descripcion: "En los formularios en fila, cuando un campo tiene una ayuda o un error debajo, los demás campos bajan y los rótulos quedan a alturas distintas («Umbral» más arriba que «Activo» y «Condición»; «Cantidad de acciones» más arriba con el error).",
    severidad: 1, evidencia: "capturas/H-09_antes.png y H-07_antes.png",
    correccion: "Alinear los campos de la fila por arriba (align-items: start) y limitar cada campo al ancho de su control (20rem), para que una ayuda larga se parta debajo en vez de mandar el campo a otra fila",
    verificado: "Sí, 7-dic-2026: E2E y unitaria H-09 (tests/e2e/evaluacion.spec.mjs y tests/unit/evaluacion_s15.test.mjs); capturas/H-09_despues.png; desnivel entre rótulos: 59 → 0 px en Watchlist y 43 → 0 px en Trading (docs/rendimiento/S15_mediciones_hallazgos_PRUEBA_TECNICA_BOT.csv)" },
  { id: "H-10", modulo: "Historial de órdenes (y fechas del Dashboard)", metodo: W, criterio: "2.4.7 Foco visible (consistencia del indicador)",
    descripcion: "Los campos de fecha «Desde» y «Hasta» pierden el anillo de foco del sitio dentro del campo: al llegar con Tab se ve en el primer segmento (el día), pero el siguiente Tab pasa al mes del mismo campo y en Chromium :focus-visible deja de aplicarse, así que solo queda el resaltado del segmento que dibuja el navegador.",
    severidad: 1, evidencia: "capturas/H-10_antes.png (foco en el mes de «Desde»); barrido: #f-desde y #f-hasta sin contorno ni sombra en algún Tab; con el foco en el día sí hay contorno",
    correccion: "input[type=date]:focus-within con el mismo contorno que :focus-visible",
    verificado: "Sí, 7-dic-2026: E2E y unitaria H-10 (tests/e2e/evaluacion.spec.mjs y tests/unit/evaluacion_s15.test.mjs); capturas/H-10_despues.png; contorno con el foco en el mes: 0 → 3 px (docs/rendimiento/S15_mediciones_hallazgos_PRUEBA_TECNICA_BOT.csv)" },
  { id: "H-11", modulo: "Fichas de la IA (Clasificación, Regresión, Recomendaciones, Optimizador, Portafolios y Backtesting)", metodo: N, criterio: "2 Coincidencia entre el sistema y el mundo real",
    descripcion: "Cada fila de la ficha empieza con un código (G1, G2, G11, G17, G10) que no se explica en la página. Son pautas de Amershi et al. (2019), pero una persona sin el curso no lo sabe.",
    severidad: 1, evidencia: "capturas/H-11_antes.png",
    correccion: "Cada código es un <abbr> con su pauta como título, y la ficha termina con la fuente: «Los códigos son pautas de interacción persona-IA de Amershi et al. (2019): …», con la lista de pautas del idioma",
    verificado: "Sí, 7-dic-2026: E2E y unitaria H-11 (tests/e2e/evaluacion.spec.mjs y tests/unit/evaluacion_s15.test.mjs); capturas/H-11_despues.png; códigos explicados en la página: 0 → 5 (docs/rendimiento/S15_mediciones_hallazgos_PRUEBA_TECNICA_BOT.csv)" },
  { id: "H-12", modulo: "Barra superior (selector de datos)", metodo: N + "; requiere personas para confirmar", criterio: "2 Coincidencia entre el sistema y el mundo real",
    descripcion: "Desde T-131 el modo por defecto se llama «DataLab», un nombre sin significado propio: el botón no dice que son los datos sintéticos del curso (lo dice la franja de cada página). Que confunda o no solo se confirma con personas; la severidad es provisional.",
    severidad: 2, evidencia: "capturas/H-12_antes.png; el botón solo dice «DataLab · 11 nov. 2026»",
    correccion: "Descripción en el botón (title y aria-describedby): «Datos sintéticos del curso» y «Precios reales de Yahoo Finance»",
    verificado: "Corrección aplicada y probada el 7-dic-2026: E2E y unitaria H-12 (tests/e2e/evaluacion.spec.mjs y tests/unit/evaluacion_s15.test.mjs); botones con descripción: 0 → 2 (docs/rendimiento/S15_mediciones_hallazgos_PRUEBA_TECNICA_BOT.csv). Si el nombre «DataLab» confunde solo lo confirman personas: queda pendiente de una prueba con usuarios" },
  { id: "H-13", modulo: "Regresión (tabla «Comprobaciones del retorno proyectado»)", metodo: W, criterio: "1.4.10 Reflujo y 1.4.12 Espaciado del texto",
    descripcion: "A 320 px y con el espaciado de texto de la técnica C36, la tabla de comprobaciones no cabe y desplaza toda la página 50 px a lo ancho: «Resultado» y «✓ Cumple» quedan fuera de la vista. Es la única tabla del sitio que no está dentro de un contenedor desplazable propio; las otras 17 páginas dan 0 px.",
    severidad: 1, evidencia: "capturas/H-13_antes.png (320 × 640 con el estilo C36); barrido: reflujo_320_espaciado = 50 en regresion.html y 0 en las demás",
    correccion: "Envolver la tabla en el contenedor desplazable del sitio (div.tw con role=\"region\", tabindex=\"0\" y nombre), como las demás tablas",
    verificado: "Sí, 7-dic-2026: E2E y unitaria H-13 (tests/e2e/evaluacion.spec.mjs y tests/unit/evaluacion_s15.test.mjs); capturas/H-13_despues.png; desborde a 320 px con el espaciado C36: 50 → 0 px (docs/rendimiento/S15_mediciones_hallazgos_PRUEBA_TECNICA_BOT.csv)" }
];

// Estado de verificación: el campo verificado de cada hallazgo (T-133) o, para una corrida puntual, --verificado H-01="…"
const verificado = {};
for (let i = 2; i < process.argv.length; i++) if (process.argv[i] === "--verificado") { const [k, ...v] = process.argv[++i].split("="); verificado[k] = v.join("="); }
const celda = v => { const s = String(v == null ? "" : v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  // Ordenadas por severidad (de mayor a menor) y luego por id, como pide el prompt P02
  const filas = [...HALLAZGOS].sort((a, b) => b.severidad - a.severidad || a.id.localeCompare(b.id)).map(h => [h.id, h.modulo, h.metodo, h.criterio, h.descripcion, h.severidad, h.evidencia, h.correccion, verificado[h.id] || h.verificado || PENDIENTE]);
  const csv = "﻿" + [COLUMNAS, ...filas].map(f => f.map(celda).join(",")).join("\n") + "\n";
  writeFileSync(join(REPO, "docs", "evaluacion", "S15_hallazgos_evaluacion_IA.csv"), csv, "utf8");
  console.log(`${filas.length} hallazgos → docs/evaluacion/S15_hallazgos_evaluacion_IA.csv`);
}
