// Recomendaciones (Spec W14 G.4, T-124): regla de 2 de 3 señales, solo SUBE/BAJA, fuerza, perfil y decisiones.
// Oráculo: los JSON originales de data/ (se recalcula aquí cada señal sin usar el módulo para la cuenta).
import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { leer, leerJSON } from "./_util.mjs";

const require = createRequire(import.meta.url);
const R = require("../../js/recomendaciones.js");
const c10 = leerJSON("data", "10_dashboard_mercado.json"), c05 = leerJSON("data", "05_clasificadores_binarios.json"), c06 = leerJSON("data", "06_regresores_precio_30d.json");
const D = { c10, c05, c06 };
const ultimo = a => a[a.length - 1];

test("señales: cada una sale de su archivo y solo puede ser SUBE o BAJA", () => {
  for (const a of c10) {
    const [cl, rg, td] = R.senales(a.ticker, c05, c06, c10);
    const p = c05.predicciones[a.ticker], r = c06.predicciones[a.ticker];
    if (p) assert.equal(cl.dir, p.votos_sube > p.votos_baja ? "SUBE" : p.votos_sube < p.votos_baja ? "BAJA" : (p.prob_media >= 0.5 ? "SUBE" : "BAJA"), a.ticker);
    if (r) assert.equal(rg.dir, ultimo(r.ensamble_mediana) > r.precio_ultimo ? "SUBE" : "BAJA", a.ticker);
    assert.equal(td.dir, a.var_1m_pct > 0 ? "SUBE" : "BAJA", a.ticker);
    for (const s of [cl, rg, td].filter(Boolean)) assert.ok(["SUBE", "BAJA"].includes(s.dir));
  }
});

test("regla: gana la dirección de 2 de 3, nunca NEUTRO/MANTENER/HOLD; fuerza según acuerdo y banda", () => {
  const s = (dir, extra) => Object.assign({ dir }, extra);
  const regr = (dir, cruza) => s(dir, { id: "regresion", cruza });
  let r = R.recomendar([s("SUBE", { id: "clasificadores" }), regr("SUBE", false), s("SUBE", { id: "tendencia" })]);
  assert.deepEqual([r.direccion, r.fuerza, r.enContra.length], ["SUBE", "alta", 0]);
  r = R.recomendar([s("SUBE", { id: "clasificadores" }), regr("SUBE", true), s("SUBE", { id: "tendencia" })]);
  assert.equal(r.fuerza, "media");
  r = R.recomendar([s("BAJA", { id: "clasificadores" }), regr("BAJA", false), s("SUBE", { id: "tendencia" })]);
  assert.deepEqual([r.direccion, r.fuerza, r.enContra.map(x => x.id)], ["BAJA", "media", ["tendencia"]]);
  r = R.recomendar([s("BAJA", { id: "clasificadores" }), regr("SUBE", true), s("BAJA", { id: "tendencia" })]);
  assert.deepEqual([r.direccion, r.fuerza], ["BAJA", "baja"]);
  // Dos señales que se contradicen (falta la tercera): sin recomendación, nunca «mantener»
  r = R.recomendar([s("SUBE", { id: "clasificadores" }), null, s("BAJA", { id: "tendencia" })]);
  assert.equal(r.direccion, null);
  assert.equal(R.recomendar([null, null, s("SUBE", { id: "tendencia" })]).direccion, null);
});

test("modelo de vista con los datos del curso: todas las tarjetas SUBE o BAJA, ordenadas por fuerza", () => {
  const mv = R.modeloVista(D, {}, "2026-11-11", "pendientes", null);
  assert.ok(mv.tarjetas.length > 0);
  assert.equal(mv.tarjetas.length + mv.sinRecomendacion, c10.length);
  assert.ok(mv.tarjetas.every(x => ["SUBE", "BAJA"].includes(x.rec.direccion) && R.FUERZAS.includes(x.rec.fuerza)));
  const orden = mv.tarjetas.map(x => R.FUERZAS.indexOf(x.rec.fuerza));
  assert.deepEqual(orden, [...orden].sort((a, b) => a - b));
  assert.deepEqual(mv.cuentas, { pendientes: mv.tarjetas.length, aceptadas: 0, descartadas: 0 });
});

test("perfil: umbrales derivados del universo (tercios de la volatilidad); solo advierten, no cambian la dirección", () => {
  const u = R.umbralesPerfil(c10), v = c10.map(a => a.volatilidad_anual_pct).sort((a, b) => a - b);
  assert.ok(u.Conservador >= v[0] && u.Conservador <= u.Moderado && u.Moderado <= v[v.length - 1]);
  assert.equal(u.Agresivo, Infinity);
  const sin = R.modeloVista(D, {}, "c", "pendientes", null), con = R.modeloVista(D, {}, "c", "pendientes", "Conservador");
  assert.ok(con.tarjetas.some(x => x.fueraPerfil), "algún activo supera el primer tercio");
  assert.ok(!sin.tarjetas.some(x => x.fueraPerfil));
  const dir = mv => Object.fromEntries(mv.tarjetas.map(x => [x.ticker, x.rec.direccion]));
  assert.deepEqual(dir(con), dir(sin));
  assert.equal(R.fueraDePerfil(99, "Agresivo", u), false);
});

test("decisiones: valen para su corte; con datos de otro corte la recomendación vuelve a pendiente", () => {
  assert.equal(R.estadoDe({ estado: "aceptada", corte: "2026-11-11" }, "2026-11-11"), "aceptadas");
  assert.equal(R.estadoDe({ estado: "descartada", corte: "2026-11-11" }, "2026-11-11"), "descartadas");
  assert.equal(R.estadoDe({ estado: "aceptada", corte: "2026-10-01" }, "2026-11-11"), "pendientes");
  const tk = R.modeloVista(D, {}, "k", "pendientes", null).tarjetas[0].ticker;
  const mv = R.modeloVista(D, { [tk]: { estado: "aceptada", corte: "k" } }, "k", "aceptadas", null);
  assert.deepEqual(mv.tarjetas.map(x => x.ticker), [tk]);
});

test("H-06: filtros por señal y «Solo mi watchlist»; las cuentas dicen lo que se verá y total, cuántas hay sin filtrar", () => {
  const todas = R.modeloVista(D, {}, "k", "pendientes", null);
  const sube = R.modeloVista(D, {}, "k", "pendientes", null, { senal: "SUBE" });
  const baja = R.modeloVista(D, {}, "k", "pendientes", null, { senal: "BAJA" });
  // Sin filtros, igual que antes; las dos señales reparten todas las tarjetas, sin otra dirección posible
  assert.deepEqual(R.modeloVista(D, {}, "k", "pendientes", null, {}).tarjetas, todas.tarjetas);
  assert.deepEqual(R.FILTROS_SENAL, ["todas", "SUBE", "BAJA"]);
  assert.ok(sube.tarjetas.length > 0 && baja.tarjetas.length > 0, "los datos del curso traen las dos señales");
  assert.equal(sube.tarjetas.length + baja.tarjetas.length, todas.tarjetas.length);
  assert.ok(sube.tarjetas.every(x => x.rec.direccion === "SUBE") && baja.tarjetas.every(x => x.rec.direccion === "BAJA"));
  assert.equal(sube.cuentas.pendientes, sube.tarjetas.length);
  assert.equal(sube.total, todas.tarjetas.length, "total no depende de la señal ni de la watchlist");
  // Solo la watchlist: exactamente los activos de la lista que tienen recomendación
  const watch = todas.tarjetas.slice(0, 3).map(x => x.ticker).concat(["NO-EXISTE"]);
  const w = R.modeloVista(D, {}, "k", "pendientes", null, { soloWatch: true, watch });
  assert.deepEqual(w.tarjetas.map(x => x.ticker).sort(), watch.slice(0, 3).sort());
  // Ambos filtros a la vez y una lista vacía
  const wb = R.modeloVista(D, {}, "k", "pendientes", null, { senal: "BAJA", soloWatch: true, watch });
  assert.ok(wb.tarjetas.every(x => x.rec.direccion === "BAJA" && watch.includes(x.ticker)));
  assert.equal(R.modeloVista(D, {}, "k", "pendientes", null, { soloWatch: true, watch: [] }).tarjetas.length, 0);
});

test("H-06: la página tiene los controles, la URL los guarda y el vacío distingue «sin resultados por los filtros»", () => {
  const html = leer("recomendaciones.html"), js = leer("js", "recomendaciones.js");
  assert.match(html, /id="filtro-senal"/);
  assert.match(html, /<input type="checkbox" id="reco-solo-watch">/);
  assert.match(html, /id="reco-conteo"/);
  assert.match(js, /ruta\.escribir\(\{ senal: v === "todas" \? "" : v \}\)/);
  assert.match(js, /ruta\.escribir\(\{ watch: e\.target\.checked \? "1" : "" \}\)/);
  assert.match(js, /recomendaciones\.vacio_filtros_titulo/);
  for (const tag of ["es-PE", "en-US"]) {
    const r = leerJSON("locales", tag + ".json").recomendaciones;
    for (const k of ["filtro_senal", "senal_todas", "vacio_filtros_titulo", "vacio_filtros"]) assert.ok(r[k], tag + " · " + k);
    assert.ok(r.conteo.one.includes("{total}") && r.conteo.other.includes("{n}"), tag + " · conteo");
  }
});

test("página y núcleo: bloque propio en la barra lateral, aviso educativo, URL y textos sin cifras escritas a mano", () => {
  const comun = require("../../js/common.js");
  const bloques = comun.NAVEGACION.map(b => b[0]);
  assert.equal(bloques.indexOf("recomendaciones"), bloques.indexOf("modelos") + 1);
  const js = leer("js", "recomendaciones.js");
  assert.match(js, /EIA\.ruta\.vista\("recomendaciones", \{ estado: "pendientes", senal: "", watch: "" \}\)/);
  assert.match(js, /EIA\.ui\.deshacer\(texto/);
  assert.match(js, /c06\.fechas_pronostico\.length/, "el horizonte se lee de 06");
  assert.doesNotMatch(js, /NEUTRO|MANTENER|HOLD/);
  for (const tag of ["es-PE", "en-US"]) {
    const d = leerJSON("locales", tag + ".json");
    assert.match(d.aviso.profesor.recomendaciones, tag === "es-PE" ? /No es asesoría/ : /Not investment advice/);
  }
});
