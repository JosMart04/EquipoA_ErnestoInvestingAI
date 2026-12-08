// Correcciones de la evaluación heurística y WCAG 2.2 del proyecto final (Lab 15, T-133).
// Cada caso nombra su hallazgo de docs/evaluacion/S15_hallazgos_evaluacion_IA.csv; la parte visible en el navegador está
// en tests/e2e/evaluacion.spec.mjs. Oráculo: los JSON de data/ y los textos de locales/, sin cifras escritas a mano.
import test from "node:test";
import assert from "node:assert/strict";
import comun from "../../js/common.js";
import { leer, leerJSON, dato, manifiesto } from "./_util.mjs";

const { EIA } = comun;
const CSS = leer("css", "styles.css"), COMUN = leer("js", "common.js");
/** Idiomas con traducción completa (qu-PE es un borrador parcial que toma es-PE). */
const IDIOMAS = manifiesto().idiomas.map(i => i.tag ?? i).filter(tag => tag !== "qu-PE");
const sinAislantes = s => s.replace(/[⁦-⁩]/g, "");
/** Sustituye los parámetros de una cadena como lo haría EIA.t, sin el aislamiento bidireccional. */
const rellenar = (s, p) => s.replace(/\{(\w+)\}/g, (_, k) => p[k]);

test("H-02 y H-03: la reserva de las capas fijas de abajo cubre la más alta y vale 0 si no hay ninguna", () => {
  assert.equal(EIA.reservaAbajo(768, []), 0, "sin franjas no se reserva nada");
  // Dos capas: manda la que empieza más arriba, más el margen
  assert.equal(EIA.reservaAbajo(768, [700, 720]), 768 - 700 + 8);
  assert.equal(EIA.reservaAbajo(768, [700.2], 0), Math.ceil(768 - 700.2), "redondea hacia arriba (nunca se queda corta)");
  assert.equal(EIA.reservaAbajo(500, [600]), 8, "una capa por debajo del borde no reserva alto negativo");
  // El CSS la usa como scroll-padding-bottom; en móvil, con la franja «SIMULACIÓN», hay un mínimo hasta medirla
  assert.match(CSS, /html \{[^}]*scroll-padding-bottom: var\(--reserva-abajo, 0px\)/);
  assert.match(CSS, /html:has\(\.franja-sim\) \{ scroll-padding-bottom: var\(--reserva-abajo, 4rem\); \}/);
  assert.match(COMUN, /const CAPAS_ABAJO = "\.franja-sim, \.franja-tour"/);
});

test("H-07: el máximo de una compra es justo lo que acepta la validación; el de una venta, lo que se tiene", () => {
  const c10 = dato("10_dashboard_mercado.json"), demo = dato("11_watchlist_alertas_portafolio_demo.json").portafolio_demo;
  const c = EIA.cartera.copia(demo);
  for (const a of c10) {
    const orden = { ticker: a.ticker, lado: "C" }, max = EIA.cartera.maximo(c, orden, a.ultimo);
    assert.equal(max, Math.floor(c.efectivo / a.ultimo), a.ticker);
    if (max > 0) assert.deepEqual(EIA.cartera.validar(c, { ...orden, cantidad: max }, a.ultimo), {}, a.ticker + " · máximo válido");
    assert.equal(EIA.cartera.validar(c, { ...orden, cantidad: max + 1 }, a.ultimo).cantidad, "efectivo", a.ticker + " · uno más ya no alcanza");
  }
  assert.equal(EIA.cartera.maximo(c, { ticker: "AAPL", lado: "C" }, 0), 0, "sin precio no hay máximo");
  for (const p of c.posiciones) {
    const precio = c10.find(a => a.ticker === p.ticker)?.ultimo ?? p.costo;
    assert.equal(EIA.cartera.maximo(c, { ticker: p.ticker, lado: "V" }, precio), p.cantidad, p.ticker);
    assert.equal(EIA.cartera.validar(c, { ticker: p.ticker, lado: "V", cantidad: p.cantidad + 1 }, precio).cantidad, "insuficiente");
  }
  assert.equal(EIA.cartera.maximo(c, { ticker: "NO-EXISTE", lado: "V" }, 1), 0);
  // Trading solo propone el máximo en los dos errores que lo admiten, y en todos los idiomas con {n}
  const trading = leer("js", "trading.js");
  assert.match(trading, /codigo === "efectivo" \|\| codigo === "insuficiente"/);
  for (const tag of IDIOMAS) {
    const tr = leerJSON("locales", tag + ".json").trading;
    for (const k of ["error_efectivo_max", "error_insuficiente_max"]) assert.match(JSON.stringify(tr[k]), /\{n\}/, tag + " · " + k);
  }
});

test("H-04: la barra lateral marca los módulos con IA con la insignia de texto, sin ★, y el lector de pantalla lo oye", () => {
  const { NAVEGACION } = comun;
  const conIA = NAVEGACION.flatMap(b => b[1]).filter(p => p[4]).map(p => p[2]);
  assert.deepEqual(conIA.sort(), ["backtesting", "clasificacion", "optimizador", "portafolios", "recomendaciones", "regresion"]);
  const sinComentarios = COMUN.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
  assert.doesNotMatch(sinComentarios, /★/, "la ★ sin leyenda ya no se usa (solo queda mencionada en comentarios)");
  // La insignia se ve pero no se lee dos veces; «usa modelos de IA» es la descripción, y el nombre, el texto visible
  // (un aria-label más largo rompía 2.5.3 según la regla label-content-name-mismatch de axe)
  assert.match(COMUN, /<span class="insignia-ia" aria-hidden="true">/);
  assert.match(COMUN, /aria-describedby="lat-ia-desc"/);
  assert.match(COMUN, /<span id="lat-ia-desc" hidden>\$\{esc\(t\("nav\.insignia_ia_desc"\)\)\}<\/span>/);
  assert.doesNotMatch(COMUN, /aria-label="\$\{esc\(EIA\.t\("nav\.insignia_ia_sr"/);
  assert.match(COMUN, /title="\$\{esc\(EIA\.t\("nav\.insignia_ia_sr", \{ modulo: r \}\)\)\}"/, "tooltip con la frase completa");
  for (const tag of IDIOMAS) {
    const nav = leerJSON("locales", tag + ".json").nav;
    for (const k of ["insignia_ia", "insignia_ia_desc"]) assert.ok(nav[k], tag + " · " + k);
    assert.match(nav.insignia_ia_sr, /^\{modulo\}/, tag + " · el tooltip empieza por el rótulo visible");
    assert.ok(nav.insignia_ia_sr.includes(nav.insignia_ia_desc), tag + " · el tooltip y la descripción dicen lo mismo");
  }
});

test("H-05: Dashboard, Detalle de activo y Comparador declaran de dónde salen la volatilidad y la beta, según el modo", () => {
  // La nota depende solo del modo: el núcleo la escribe con el texto fijo (data-i18n-modo), en un solo lugar para las
  // dos páginas, y la cambia con el modo; ningún módulo la vuelve a escribir
  for (const pagina of ["index.html", "activo.html"]) {
    assert.match(leer(pagina), /<p class="mut" id="nota-riesgo" data-i18n-modo="dashboard\.nota_riesgo"><\/p>/, pagina);
  }
  for (const js of ["dashboard.js", "activo.js"]) assert.doesNotMatch(leer("js", js), /nota-riesgo|nota_riesgo/, js);
  const nucleo = leer("js", "common.js");
  assert.match(nucleo, /\[data-i18n-modo\]/);
  assert.match(nucleo, /i18nModo \+ \(EIA\.modo\(\) === "real" \? "_real" : "_profesor"\)/);
  assert.match(nucleo, /pintarShell\(\); EIA\.traducir\(\); \}/, "setModo vuelve a traducir el texto que depende del modo");
  assert.match(leer("comparador.html"), /<p class="mut" id="nota-difiere"><\/p>/);
  assert.match(leer("js", "comparador.js"), /comparador\.nota_difiere_/);
  for (const tag of IDIOMAS) {
    const d = leerJSON("locales", tag + ".json");
    for (const k of ["nota_riesgo_profesor", "nota_riesgo_real"]) assert.ok(d.dashboard[k], tag + " · " + k);
    for (const k of ["nota_difiere_profesor", "nota_difiere_real"]) assert.ok(d.comparador[k], tag + " · " + k);
  }
});

test("H-08: una sola columna «Ir a» con los dos enlaces y cada nombre contiene su texto visible y el activo (WCAG 2.5.3)", () => {
  const js = leer("js", "dashboard.js");
  assert.match(js, /clave: "ir", titulo: t\("dashboard\.col_ir"\)/);
  assert.doesNotMatch(js, /clave: "detalle"|clave: "enlace"/, "ya no son dos columnas");
  assert.match(CSS, /\.ir-a \{ display: flex; flex-direction: column;/);
  // Tabla compacta: con fuentes anchas (Verdana, DejaVu Sans) también cabe a 1366 px con la barra lateral abierta
  assert.match(CSS, /#tabla-universo \{ font-size: \.875rem; \}/);
  assert.match(CSS, /#tabla-universo th, #tabla-universo td \{ padding-inline: \.4rem; \}/);
  for (const tag of IDIOMAS) {
    const d = leerJSON("locales", tag + ".json").dashboard;
    assert.ok(d.col_ir, tag + " · col_ir");
    for (const texto of [d.col_detalle, d.col_enlace]) {
      const nombre = sinAislantes(rellenar(d.enlace_de, { texto, ticker: "AAPL" }));
      assert.ok(nombre.includes(texto) && nombre.includes("AAPL"), `${tag} · «${nombre}» contiene «${texto}»`);
    }
  }
});

test("H-01, H-09, H-10, H-12 y H-13: foco y nombre de la cinta, rótulos alineados, foco de fecha, botones de modo y tabla de Regresión", () => {
  // H-01: con movimiento reducido la cinta es una región enfocable con nombre; si se mueve sola, no se enfoca
  assert.match(COMUN, /if \(EIA\.movimientoReducido\(\)\) \{ v\.tabIndex = 0; v\.setAttribute\("role", ?"region"\);/);
  // H-09 y H-10
  assert.match(CSS, /\.row\.campos \{ align-items: start; \}/);
  assert.match(CSS, /input\[type="date"\]:focus-within \{ outline: 3px solid var\(--ac\); outline-offset: 2px; \}/);
  assert.match(leer("trading.html"), /<div class="row campos">/);
  assert.match(leer("watchlist.html"), /<form id="form-alerta" novalidate>\s*<div class="row campos">/);
  // H-12: cada botón de modo describe qué datos son
  for (const m of ["profesor", "real"]) assert.match(COMUN, new RegExp(`aria-describedby="desc-modo-${m}"`));
  // H-13: la tabla de verificación de Regresión se desplaza dentro de su región, no la página
  assert.match(leer("js", "regresion.js"), /<div class="tw" role="region" tabindex="0" aria-label="\$\{esc\(t\("regresion\.verif_caption"/);
  for (const tag of IDIOMAS) {
    const d = leerJSON("locales", tag + ".json");
    for (const k of ["cinta_ventana", "modo_profesor_desc", "modo_real_desc"]) assert.ok(d.shell[k], tag + " · shell." + k);
  }
});

test("H-11: la ficha de la IA explica sus códigos G1–G17 y cita la fuente con el año como dato, no como cifra en el texto", () => {
  assert.match(COMUN, /<abbr class="pauta" title="\$\{esc\(pauta\(k\)\)\}">/);
  assert.match(COMUN, /const ANIO_AMERSHI = "2019";/);
  assert.match(COMUN, /EIA\.fmt\.lista\(/);
  for (const tag of IDIOMAS) {
    const f = leerJSON("locales", tag + ".json").ficha;
    for (const k of ["pauta_que_hace", "pauta_que_tan_bien", "pauta_por_que", "pauta_controlas", "pauta_ignorar"]) assert.ok(f[k], tag + " · " + k);
    assert.match(f.fuente, /\{anio\}/, tag + " · fuente con {anio}");
    assert.match(f.fuente, /\{lista\}/, tag + " · fuente con {lista}");
    assert.match(f.pauta_item, /\{codigo\}/, tag + " · pauta_item");
  }
});
