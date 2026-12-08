// Cómo funciona (T-134, línea C del Lab 15): modelo de vista puro de js/como-funciona.js. Sin cifras fijas: cada
// esperado se calcula desde los JSON de data/ y data_real/ o desde los propios datos de la prueba.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import comun from "../../js/common.js";
import Como from "../../js/como-funciona.js";
import { leer, leerJSON, dato, aplanar, manifiesto, contraste } from "./_util.mjs";

const { EIA, NAVEGACION } = comun;
const es = aplanar(leerJSON("locales", "es-PE.json"));
const existe = k => k in es || (k + "#other") in es;

test("los archivos del contrato son los mismos que precarga sw.js y existen en data/ y data_real/", () => {
  const sw = leer("sw.js"), lista = sw.match(/const DATOS = \[([^\]]+)\]/)[1].match(/"[^"]+\.json"/g).map(s => s.slice(1, -1));
  assert.deepEqual(Como.ARCHIVOS, lista);
  for (const a of Como.ARCHIVOS) {
    assert.ok(existsSync(new URL("../../data/" + a, import.meta.url)), "data/" + a);
    assert.ok(existsSync(new URL("../../data_real/" + a, import.meta.url)), "data_real/" + a);
  }
});

test("el flujo tiene cuatro pasos en orden y el paso 1 y el 2 cambian con el modo", () => {
  const c = { activos: 3, modelos: 5, archivos: 7, version: "x" };
  const real = Como.pasos("real", c), profesor = Como.pasos("profesor", c);
  assert.deepEqual(real.map(p => p.id), ["generar", "validar", "publicar", "leer"]);
  assert.deepEqual(profesor.map(p => p.id), ["generar", "validar", "publicar", "leer"]);
  assert.equal(real[0].clave, "como.paso1_real");
  assert.equal(profesor[0].clave, "como.paso1_profesor");
  assert.equal(real[0].donde, "py");
  assert.equal(profesor[0].donde, "curso", "en DataLab nada se descarga: es el escenario fijo del curso");
  assert.equal(real[1].clave, "como.paso2_real");
  assert.equal(profesor[1].clave, "como.paso2_profesor");
  assert.equal(real[2].params.carpeta, "data_real/");
  assert.equal(profesor[2].params.carpeta, "data/");
  assert.deepEqual([real[2].donde, real[3].donde], ["pages", "nav"]);
  for (const p of [...real, ...profesor]) {
    assert.ok(existe(p.clave), "falta " + p.clave);
    assert.ok(existe("como.paso_" + p.id), "falta como.paso_" + p.id);
    assert.ok(existe("como.donde_" + p.donde), "falta como.donde_" + p.donde);
  }
});

test("los conteos del flujo salen de 01, 05 y 06; la versión del contrato, de meta.json", () => {
  const c01 = dato("01_universo_tickers.json"), c05 = dato("05_clasificadores_binarios.json"), c06 = dato("06_regresores_precio_30d.json");
  const meta = Object.assign(leerJSON("data_real", "meta.json"), { disponible: true });
  const profesor = Como.cuenta(c01, c05, c06, meta, "profesor");
  assert.equal(profesor.activos, c01.length);
  assert.equal(profesor.modelos, c05.modelos.length + c06.modelos.length);
  assert.equal(profesor.archivos, Como.ARCHIVOS.length);
  assert.equal(profesor.version, null, "en DataLab no hay meta.json");
  assert.equal(Como.cuenta(c01, c05, c06, meta, "real").version, meta.version_contrato);
  assert.equal(Como.cuenta(c01, null, c06, meta, "real").modelos, null, "sin 05 no se inventa el total");
  assert.equal(Como.cuenta(null, c05, c06, { disponible: false }, "real").activos, null);
});

test("frescura: DataLab es fijo; Reales dice al día, desactualizado o sin datos, y cuenta los activos de meta.json", () => {
  const meta = leerJSON("data_real", "meta.json");
  const mr = Object.assign({}, meta, { disponible: true, antiguedad_habiles: 0, vencido: false });
  const mp = { disponible: true, fecha_corte: dato("13_patrones_y_parametros.json").fecha_ancla_precios };
  const [p, r] = Como.frescura(mp, mr, "real");
  assert.equal(p.estado, "fijo");
  assert.equal(p.fecha, mp.fecha_corte);
  assert.deepEqual([p.en_uso, r.en_uso], [false, true]);
  assert.equal(r.estado, "al_dia");
  assert.equal(r.fecha, meta.fecha_corte);
  assert.equal(r.activos_ok, meta.tickers_ok.length);
  assert.equal(r.activos_total, meta.tickers_ok.length + meta.tickers_con_problemas.length);
  assert.equal(r.ejecucion, meta.metodologia.modo);
  assert.equal(Como.frescura(mp, Object.assign({}, mr, { vencido: true }), "real")[1].estado, "vencido");
  const sin = Como.frescura(mp, { disponible: false }, "profesor");
  assert.equal(sin[1].estado, "sin_datos");
  assert.equal(sin[1].activos_total, null);
  assert.deepEqual([sin[0].en_uso, sin[1].en_uso], [true, false]);
  for (const k of ["estado_fijo", "estado_al_dia", "estado_vencido", "real_sin", "profesor_sin"]) assert.ok(existe("como." + k), k);
});

test("qué se ejecuta dónde: las versiones de Python salen de meta.json y el navegador no inventa versiones", () => {
  const versiones = leerJSON("data_real", "meta.json").metodologia.versiones;
  const filas = Como.donde(versiones);
  assert.deepEqual(filas.map(f => f.tarea), Como.TAREAS.map(t => t[0]));
  for (const f of filas) {
    assert.ok(existe("como.tarea_" + f.tarea), "falta como.tarea_" + f.tarea);
    assert.ok(["py", "nav"].includes(f.lugar));
    for (const c of f.con) {
      if (c.clave) { assert.ok(existe(c.clave), "falta " + c.clave); continue; }
      if (c.python) assert.ok(Object.values(versiones).includes(c.version), c.nombre + " sin su versión de meta.json");
      else assert.equal(c.version, null, c.nombre + ": en el navegador no se muestra versión");
    }
  }
  const sinMeta = Como.donde(null).flatMap(f => f.con).filter(c => c.python);
  assert.ok(sinMeta.length > 0 && sinMeta.every(c => c.version === null), "sin meta.json, versiones vacías («—»)");
});

test("cortes: del más reciente al más antiguo, con la misma regla que el selector del núcleo", () => {
  const ix = leerJSON("data_real", "cortes", "index.json");
  const c = Como.cortes(ix);
  assert.deepEqual(c.lista, EIA.ordenarCortes(ix));
  assert.equal(c.ultimo, c.lista[0]);
  if (ix.ultimo) assert.equal(c.ultimo, ix.ultimo, "el último corte son los archivos de la raíz de data_real/");
  assert.deepEqual(Como.cortes(null), { lista: [], ultimo: null });
  assert.deepEqual(Como.cortes({ cortes: [] }), { lista: [], ultimo: null });
});

test("estado de un workflow: palabra y símbolo para correcta, fallo, en curso y los demás finales", () => {
  const base = { created_at: "a", html_url: "u", event: "push" };
  const e = o => Como.estadoEjecucion(Object.assign({}, base, o));
  assert.deepEqual([e({ status: "completed", conclusion: "success" }).estado, e({ status: "completed", conclusion: "success" }).simbolo], ["correcta", "✓"]);
  assert.equal(e({ status: "completed", conclusion: "failure" }).estado, "fallo");
  assert.equal(e({ status: "completed", conclusion: "timed_out" }).estado, "fallo");
  assert.equal(e({ status: "in_progress", conclusion: null }).estado, "en_curso");
  assert.equal(e({ status: "queued", conclusion: null }).estado, "en_curso");
  assert.equal(e({ status: "completed", conclusion: "cancelled" }).estado, "otro");
  assert.equal(Como.estadoEjecucion(undefined).estado, "sin_ejecuciones");
  assert.equal(e({ status: "completed", conclusion: "success", run_started_at: "b" }).fecha, "b", "la fecha de inicio, si está");
  for (const k of ["correcta", "fallo", "en_curso", "otro", "sin_ejecuciones"]) assert.ok(existe("como.run_" + k), "falta como.run_" + k);
  for (const k of ["correcta", "fallo", "en_curso", "otro", "sin_ejecuciones"]) {
    const s = k === "sin_ejecuciones" ? Como.estadoEjecucion(null) : e({ status: k === "en_curso" ? "in_progress" : "completed", conclusion: { correcta: "success", fallo: "failure", otro: "skipped" }[k] });
    assert.ok(s.simbolo && s.simbolo.trim(), k + ": el estado lleva símbolo además de la palabra");
  }
});

test("la API de GitHub: el repositorio del proyecto, los workflows que existen y solo la rama main", () => {
  for (const [archivo, clave] of Como.WORKFLOWS) {
    assert.ok(existsSync(new URL("../../.github/workflows/" + archivo, import.meta.url)), archivo);
    assert.ok(existe(clave), clave);
    const u = new URL(Como.urlApi(EIA.REPO, archivo));
    assert.equal(u.origin, "https://api.github.com");
    assert.equal(u.pathname, `/repos/${new URL(EIA.REPO).pathname.slice(1)}/actions/workflows/${archivo}/runs`);
    assert.equal(u.searchParams.get("branch"), "main");
  }
  assert.match(EIA.REPO, /^https:\/\/github\.com\/[^/]+\/[^/]+$/);
  assert.match(leer("js", "acerca.js"), /\[EIA\.REPO, "repo"\]/, "Acerca de usa la misma URL");
  // El service worker no guarda otros orígenes: el estado de los workflows nunca sale de la caché
  assert.match(leer("sw.js"), /if \(url\.origin !== self\.location\.origin\) return;/);
});

test("registro: barra lateral (Cuenta), service worker, voz, idiomas y página con el patrón del sitio", () => {
  const cuenta = NAVEGACION.find(b => b[0] === "cuenta")[1], fila = cuenta.find(p => p[0] === "como-funciona.html");
  assert.deepEqual(fila.slice(0, 4), ["como-funciona.html", "nav.como", "como", "flujo"]);
  assert.match(leer("assets", "iconos.svg"), /<symbol id="i-flujo"/);
  const sw = leer("sw.js");
  assert.match(sw, /"como-funciona\.html"/);
  assert.match(sw, /"js\/como-funciona\.js"/);
  const html = leer("como-funciona.html");
  assert.match(html, /<body data-page="como">/);
  assert.match(html, /<script src="js\/como-funciona\.js"><\/script>\s*<\/main>/);
  assert.match(html, /<ol id="flujo" class="flujo[^"]*" role="list">/, "el flujo es una lista ordenada");
  for (const tag of manifiesto().idiomas.map(i => i.tag || i)) assert.match(html, new RegExp(`hreflang="${tag}" href="como-funciona\\.html\\?lang=${tag}"`), tag);
  for (const tag of manifiesto().idiomas.map(i => i.tag || i).filter(t => t !== "qu-PE")) {
    // Sin la categoría de plural: cada idioma tiene las suyas (CLDR), y eso lo revisan las pruebas de i18n
    const base = o => new Set(Object.keys(aplanar(o)).map(k => k.split("#")[0]));
    const d = base(leerJSON("locales", tag + ".json"));
    for (const k of [...base(leerJSON("locales", "es-PE.json"))].filter(k => k.startsWith("como.") || k === "nav.como" || k === "voz.m_como")) assert.ok(d.has(k), `${tag} · ${k}`);
  }
});

test("estilos: un color pastel por tipo, con su texto, en claro y en oscuro", () => {
  const css = leer("css", "styles.css");
  for (const v of ["--cf-py", "--cf-pages", "--cf-nav", "--cf-ir"]) {
    const n = (css.match(new RegExp(v + ":", "g")) || []).length;
    assert.ok(n >= 3, v + " en claro, en oscuro forzado y en oscuro del sistema");
    assert.ok((css.match(new RegExp(v + "-t:", "g")) || []).length === n, v + "-t: cada fondo con su color de texto");
  }
  // Contraste de texto ≥ 4,5:1 sobre cada pastel (WCAG 1.4.3), en claro y en oscuro
  for (const bloque of css.match(/(?::root|:root\[data-theme="dark"\]|:root:not\(\[data-theme="light"\]\)) \{ --cf-py[^}]+\}/g)) {
    for (const v of ["py", "pages", "nav", "ir"]) {
      const fondo = bloque.match(new RegExp(`--cf-${v}: (#[0-9a-f]{6})`, "i"))[1], texto = bloque.match(new RegExp(`--cf-${v}-t: (#[0-9a-f]{6})`, "i"))[1];
      assert.ok(contraste(fondo, texto) >= 4.5, `--cf-${v}: ${contraste(fondo, texto).toFixed(2)}:1`);
    }
  }
});
