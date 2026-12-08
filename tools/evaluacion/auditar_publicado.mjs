// tools/evaluacion/auditar_publicado.mjs — auditoría final del sitio publicado en GitHub Pages (Lab 15, T-137).
// La evaluación (evaluar_wcag.mjs) y la CI prueban el sitio servido en local; esta herramienta prueba lo que ve el
// docente: la URL pública, con su red, su service worker y la hora real (la frescura del Modo real se calcula contra hoy).
//
// 1. Barrido: cada página de la barra lateral y una ruta inexistente (Pages sirve 404.html), en DataLab y Reales, en
//    es-PE, en-US y ar-EG, a 1366 y 390 px, en un perfil limpio. Por combinación mide:
//    - estado HTTP del documento, título, un solo h1, «Saltar al contenido» primero, lang y dir;
//    - axe-core (wcag2a, wcag2aa, wcag21a, wcag21aa y wcag22aa) y desborde horizontal;
//    - errores de JavaScript, errores de consola y recursos fallidos: propios, de la CDN y de la API de GitHub (esta
//      última es mejora progresiva de «Cómo funciona»: si no responde, el módulo muestra un enlace a Actions).
// 2. Rutas (Spec W14 G.5.2, casos del P04 de la Semana 14) en el Dashboard publicado: recurso con historial, filtro sin
//    historial, Atrás, Adelante, recarga, enlace compartido en un perfil nuevo, recurso inexistente, ruta desconocida a
//    cualquier profundidad, «?modo=real» de un solo uso, service worker activo y versión publicada igual a la del repositorio.
// Es una prueba técnica de laboratorio (rotulada PRUEBA_TECNICA_BOT): no son datos de personas.
//
// Uso: node tools/evaluacion/auditar_publicado.mjs [--base <URL del sitio>] [--paginas a,b] [--modos profesor,real]
//      [--idiomas es-PE,en-US,ar-EG] [--anchos 1366,390] [--sin-rutas] [--prefijo S15_auditoria_sitio_publicado]
// Salida: docs/web/<prefijo>_PRUEBA_TECNICA_BOT.{csv,json}, S15_rutas_sitio_publicado_PRUEBA_TECNICA_BOT.csv (si se prueban
// las rutas) y el resumen docs/web/<prefijo>.md (todas las cifras salen de las mediciones).
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { resolve, join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const require = createRequire(join(REPO, "tests", "package.json"));
const { chromium } = require("@playwright/test");
const AXE = join(REPO, "tests", "node_modules", "axe-core", "axe.min.js");
const ETIQUETAS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

const arg = (n, def) => { const i = process.argv.indexOf("--" + n); return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[i + 1] : def; };
// La URL de Pages sale de la del repositorio que usa el sitio (EIA.REPO): github.com/<cuenta>/<repo> → <cuenta>.github.io/<repo>/
const URL_REPO = readFileSync(join(REPO, "js", "common.js"), "utf8").match(/EIA\.REPO = "([^"]+)"/)[1];
const [, CUENTA, NOMBRE] = URL_REPO.match(/github\.com\/([^/]+)\/([^/]+)$/);
const BASE = arg("base", `https://${CUENTA.toLowerCase()}.github.io/${NOMBRE}/`).replace(/\/?$/, "/");
const MODOS = arg("modos", "profesor,real").split(",");
const IDIOMAS = arg("idiomas", "es-PE,en-US,ar-EG").split(",");
const ANCHOS = arg("anchos", "1366,390").split(",").map(Number);
const ALTO = { 1366: 768, 390: 844 };
const DIR_ESPERADO = { "ar-EG": "rtl", "he-IL": "rtl" };
// La ruta inexistente prueba la 404 de Pages (y su <base href> calculado) desde una carpeta que no existe
const RUTA_404 = "no/existe/ruta.html";
const PAGINAS = arg("paginas", null)?.split(",") ?? require(join(REPO, "js", "common.js")).PAGINAS_NAV.map(p => p[0]).concat([RUTA_404]);
const canal = () => process.env.MEDIR_CANAL || (["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe"].some(existsSync) ? "chrome" : "msedge");

async function listo(p) {
  await p.waitForFunction(() => !document.documentElement.classList.contains("carga-inicial") && !document.querySelector("main[aria-busy=true]"), null, { timeout: 30000 }).catch(() => {});
  // «Cómo funciona» consulta la API de GitHub después de pintar: se espera su respuesta o el enlace de reemplazo
  await p.waitForFunction(() => !document.querySelector("#ejecuciones") || document.querySelector("#ejecuciones dl, #ejecuciones p"), null, { timeout: 20000 }).catch(() => {});
  await p.waitForTimeout(1200);
}
const ESTRUCTURA = `() => { const html = document.documentElement;
  const foco = [...document.querySelectorAll("a[href],button,input,select,textarea,[tabindex]")].filter(e => e.tabIndex >= 0 && e.getClientRects().length);
  const primero = foco[0];
  return { lang: html.lang, dir: html.dir || "ltr", titulo: document.title, h1: document.querySelectorAll("h1").length,
    saltar: !!(primero && primero.matches("a[href^='#']") && document.querySelector(primero.getAttribute("href"))),
    desborde: Math.max(0, html.scrollWidth - html.clientWidth) }; }`;
async function axe(p) {
  await p.addScriptTag({ path: AXE });
  return p.evaluate(async tags => (await window.axe.run(document, { runOnly: { type: "tag", values: tags }, resultTypes: ["violations"] }))
    .violations.map(v => ({ id: v.id, impacto: v.impact, nodos: v.nodes.length, ejemplo: v.nodes.slice(0, 3).map(n => n.target.join(" ")) })), ETIQUETAS);
}
/** Clasifica un recurso fallido: del propio sitio, de la API de GitHub (mejora progresiva) o externo (CDN). */
const origen = url => (url.startsWith(BASE) ? "propio" : new URL(url).host === "api.github.com" ? "api_github" : "externo");

/** Abre una página en un perfil limpio y escucha errores y recursos fallidos. */
async function abrir(navegador, { ancho = 1366, idioma = "es-PE" } = {}) {
  const ctx = await navegador.newContext({ viewport: { width: ancho, height: ALTO[ancho] || 800 }, locale: idioma, timezoneId: "America/Lima",
    colorScheme: "light", reducedMotion: "reduce" });
  await ctx.addInitScript('try { localStorage.setItem("eia_tour", JSON.stringify("visto")); } catch (e) {}');
  const p = await ctx.newPage();
  const ev = { consola: [], js: [], fallidos: [], cancelados: 0 };
  p.on("console", m => { if (m.type() === "error" && !/^Failed to load resource/.test(m.text())) ev.consola.push(m.text().slice(0, 160)); });
  p.on("pageerror", e => ev.js.push(e.message.slice(0, 160)));
  // Una petición que la propia página cancela (cambio de página, tiempo de espera del módulo) no es un recurso roto
  p.on("requestfailed", r => { const f = r.failure()?.errorText || ""; if (/ERR_ABORTED/.test(f)) ev.cancelados++; else ev.fallidos.push({ url: r.url(), estado: f }); });
  p.on("response", r => { if (r.status() >= 400 && !/favicon\.ico$/.test(r.url())) ev.fallidos.push({ url: r.url(), estado: r.status() }); });
  return { ctx, p, ev };
}

const navegador = await chromium.launch({ headless: true, channel: canal() });
const resultados = [], rutas = [];
const inicio = new Date();
try {
  /* ── 1. Barrido ── */
  for (const pagina of PAGINAS) for (const modo of MODOS) for (const idioma of IDIOMAS) for (const ancho of ANCHOS) {
    const { ctx, p, ev } = await abrir(navegador, { ancho, idioma });
    const url = `${BASE}${pagina}?lang=${idioma}${modo === "real" ? "&modo=real" : ""}`;
    const t0 = Date.now();
    const resp = await p.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
    await listo(p);
    const r = { pagina, modo, idioma, ancho, url: url.replace(BASE, ""), estado_http: resp ? resp.status() : 0, ms_listo: Date.now() - t0, ...(await p.evaluate(`(${ESTRUCTURA})()`)) };
    r.estado_esperado = pagina === RUTA_404 ? 404 : 200;
    r.dir_ok = r.dir === (DIR_ESPERADO[idioma] || "ltr") && r.lang === idioma;
    r.axe = await axe(p);
    // El documento de la ruta inexistente responde 404 a propósito: no es un recurso roto
    const fallidos = ev.fallidos.filter(f => !(pagina === RUTA_404 && f.url.split("?")[0] === BASE + RUTA_404 && f.estado === 404));
    Object.assign(r, { errores_js: ev.js, errores_consola: ev.consola, cancelados: ev.cancelados,
      recursos: { propio: fallidos.filter(f => origen(f.url) === "propio"), externo: fallidos.filter(f => origen(f.url) === "externo"), api_github: fallidos.filter(f => origen(f.url) === "api_github") } });
    resultados.push(r);
    const nAxe = r.axe.reduce((s, v) => s + v.nodos, 0);
    console.log(`${pagina} ${modo} ${idioma} ${ancho}px · HTTP ${r.estado_http} · axe ${r.axe.length}/${nAxe} · desborde ${r.desborde} · lang/dir ${r.dir_ok ? "ok" : r.lang + "/" + r.dir}`
      + ` · js ${ev.js.length} · consola ${ev.consola.length} · recursos ${r.recursos.propio.length}/${r.recursos.externo.length}/${r.recursos.api_github.length} · ${r.ms_listo} ms`);
    await ctx.close();
  }

  /* ── 2. Rutas en el Dashboard publicado ── */
  if (!process.argv.includes("--sin-rutas")) {
    // Oráculo: los activos se leen de los JSON originales de data/ (los mismos que publica Pages), no del módulo probado
    const tickers = JSON.parse(readFileSync(join(REPO, "data", "10_dashboard_mercado.json"), "utf8")).map(a => a.ticker);
    const [A, B] = [tickers[0], tickers[4]];
    const { ctx, p, ev } = await abrir(navegador);
    const param = n => new URL(p.url()).searchParams.get(n);
    const esperar = async (f, ms = 10000) => { const fin = Date.now() + ms; while (Date.now() < fin) { if (await f()) return true; await p.waitForTimeout(150); } return false; };
    async function caso(nombre, esperado, f) {
      let resultado = "ok", detalle = "";
      try { const r = await f(); if (r !== true) { resultado = "falla"; detalle = String(r || ""); } } catch (e) { resultado = "falla"; detalle = e.message.split("\n")[0].slice(0, 160); }
      rutas.push({ caso: nombre, ruta: p.url().replace(BASE, ""), esperado, resultado, detalle });
      console.log(`ruta ${nombre}: ${resultado}${detalle ? " · " + detalle : ""}`);
    }
    await p.goto(BASE + "index.html", { waitUntil: "domcontentloaded" }); await listo(p);
    await caso("recurso", "Cambiar de activo escribe ?t= y crea historial; el título nombra el activo", async () => {
      await p.selectOption("#activo", A); await esperar(async () => param("t") === A);
      const largo = await p.evaluate(() => history.length);
      await p.selectOption("#activo", B); await esperar(async () => param("t") === B);
      return (await p.evaluate(() => history.length)) === largo + 1 && (await p.title()).startsWith(B + " · ") || `historial o título: ${await p.title()}`;
    });
    await caso("filtro", "Cambiar el rango escribe ?rango= sin crear historial", async () => {
      const largo = await p.evaluate(() => history.length);
      await p.locator('#rango button[data-valor="3m"]').click(); await esperar(async () => param("rango") === "3m");
      return param("rango") === "3m" && (await p.evaluate(() => history.length)) === largo || "rango " + param("rango");
    });
    await caso("atras", "Atrás vuelve al activo anterior y lleva el foco al h1", async () => {
      await p.goBack(); await esperar(async () => param("t") === A);
      return (await p.inputValue("#activo")) === A && (await p.evaluate(() => document.activeElement && document.activeElement.tagName === "H1")) || "activo " + (await p.inputValue("#activo"));
    });
    await caso("adelante", "Adelante vuelve con el filtro de esa entrada", async () => {
      await p.goForward(); await esperar(async () => param("t") === B);
      return (await p.inputValue("#activo")) === B && (await p.getAttribute('#rango button[data-valor="3m"]', "aria-pressed")) === "true" || "activo " + (await p.inputValue("#activo"));
    });
    await caso("recarga", "Recargar conserva el activo y el filtro", async () => {
      await p.reload({ waitUntil: "domcontentloaded" }); await listo(p);
      return (await p.inputValue("#activo")) === B && (await p.getAttribute('#rango button[data-valor="3m"]', "aria-pressed")) === "true" || "tras recargar " + (await p.inputValue("#activo"));
    });
    const enlace = p.url();
    await caso("enlace_compartido", "El enlace abre la misma vista en un perfil sin nada guardado", async () => {
      const otro = await abrir(navegador);
      await otro.p.goto(enlace, { waitUntil: "domcontentloaded" }); await listo(otro.p);
      const ok = (await otro.p.inputValue("#activo")) === B && (await otro.p.getAttribute('#rango button[data-valor="3m"]', "aria-pressed")) === "true";
      await otro.ctx.close();
      return ok || "la vista compartida no coincide";
    });
    await caso("recurso_inexistente", "?t= inexistente muestra un aviso con salida y deja un activo válido en la URL", async () => {
      await p.goto(BASE + "index.html?t=NOEXISTE", { waitUntil: "domcontentloaded" }); await listo(p);
      const aviso = p.locator(".ruta-invalida");
      return (await aviso.isVisible()) && (await aviso.textContent()).includes("NOEXISTE") && tickers.includes(param("t")) || "sin aviso o activo inválido";
    });
    await caso("ruta_desconocida", "Una ruta inexistente a cualquier profundidad responde 404 con salidas que funcionan", async () => {
      const r = await p.goto(BASE + RUTA_404, { waitUntil: "domcontentloaded" }); await listo(p);
      const href = await p.evaluate(() => { const a = document.querySelector('a.btn[href="index.html"]'); return a ? a.href : ""; });
      return r.status() === 404 && href === BASE + "index.html" && (await p.locator("#abrir-buscador-404").isVisible()) || `HTTP ${r.status()} · salida ${href}`;
    });
    await caso("modo_real", "?modo=real activa el Modo real y el parámetro se quita de la URL", async () => {
      await p.goto(BASE + "index.html?modo=real", { waitUntil: "domcontentloaded" }); await listo(p);
      const modo = await p.evaluate(() => window.EIA && window.EIA.modo());
      await p.evaluate(() => window.EIA && window.EIA.setModo && window.EIA.setModo("profesor"));
      return modo === "real" && param("modo") === null || `modo ${modo} · URL ${param("modo")}`;
    });
    await caso("service_worker", "El service worker se registra y controla la página tras recargar", async () => {
      await p.goto(BASE + "index.html", { waitUntil: "domcontentloaded" }); await listo(p);
      const alcance = await p.evaluate(() => Promise.race([navigator.serviceWorker.ready.then(r => r.scope), new Promise(ok => setTimeout(() => ok(""), 15000))]));
      await p.reload({ waitUntil: "domcontentloaded" }); await listo(p);
      const controla = await p.evaluate(() => !!navigator.serviceWorker.controller);
      return alcance === BASE && controla || `alcance ${alcance} · controla ${controla}`;
    });
    await caso("version_publicada", "La versión del service worker publicado es la del repositorio", async () => {
      const local = readFileSync(join(REPO, "sw.js"), "utf8").match(/const VERSION = "([^"]+)"/)[1];
      const publicada = (await (await p.request.get(BASE + "sw.js")).text()).match(/const VERSION = "([^"]+)"/)?.[1];
      return publicada === local || `publicada ${publicada} · repositorio ${local}`;
    });
    rutas.forEach(r => { r.errores_js = ev.js.length; });
    await ctx.close();
  }
} finally {
  await navegador.close();
}

/* ── Salida ── */
const DIR = join(REPO, "docs", "web");
mkdirSync(DIR, { recursive: true });
const git = (...a) => { try { return execFileSync("git", a, { cwd: REPO, encoding: "utf8" }).trim(); } catch (e) { return ""; } };
const meta = { herramienta: "tools/evaluacion/auditar_publicado.mjs", sitio: BASE, inicio: inicio.toISOString().slice(0, 19), fin: new Date().toISOString().slice(0, 19),
  commit_main: git("rev-parse", "--short", "origin/main"), navegador: canal(), axe: require(join(REPO, "tests", "node_modules", "axe-core", "package.json")).version,
  etiquetas_axe: ETIQUETAS, rotulo: "PRUEBA_TECNICA_BOT", nota: "Prueba automática de laboratorio contra el sitio publicado; no son datos de personas." };
const NOMBRE_MD = arg("prefijo", "S15_auditoria_sitio_publicado"), PREFIJO = NOMBRE_MD + "_PRUEBA_TECNICA_BOT";
writeFileSync(join(DIR, PREFIJO + ".json"), JSON.stringify({ meta, resultados, rutas }, null, 1) + "\n", "utf8");
const celda = v => { const s = v == null ? "" : String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
const csv = (col, filas) => "\uFEFF" + [col.join(","), ...filas.map(f => col.map(c => celda(f[c])).join(","))].join("\n") + "\n";
const COL = ["pagina", "modo", "idioma", "ancho", "url", "estado_http", "estado_esperado", "lang", "dir", "dir_ok", "titulo", "h1", "saltar", "desborde",
  "axe_reglas", "axe_nodos", "axe_ids", "errores_js", "errores_consola", "recursos_propios", "recursos_externos", "api_github", "cancelados", "ms_listo", "rotulo"];
const filas = resultados.map(r => ({ ...r, axe_reglas: r.axe.length, axe_nodos: r.axe.reduce((s, v) => s + v.nodos, 0), axe_ids: r.axe.map(v => v.id).join(" "),
  errores_js: r.errores_js.length, errores_consola: r.errores_consola.length, recursos_propios: r.recursos.propio.length, recursos_externos: r.recursos.externo.length,
  api_github: r.recursos.api_github.length, rotulo: "PRUEBA_TECNICA_BOT" }));
writeFileSync(join(DIR, PREFIJO + ".csv"), csv(COL, filas), "utf8");
if (rutas.length) writeFileSync(join(DIR, "S15_rutas_sitio_publicado_PRUEBA_TECNICA_BOT.csv"),
  csv(["caso", "ruta", "esperado", "resultado", "detalle", "errores_js", "rotulo"], rutas.map(r => ({ ...r, rotulo: "PRUEBA_TECNICA_BOT" }))), "utf8");

/* ── Resumen en Markdown: cada cifra sale de las filas de arriba ── */
const ent = x => x.toLocaleString("es-PE"), lista = xs => new Intl.ListFormat("es", { type: "conjunction" }).format(xs);
const suma = c => filas.reduce((s, f) => s + Number(f[c] || 0), 0), con = c => filas.filter(f => Number(f[c]) > 0).length;
const nPag = new Set(filas.map(f => f.pagina)).size, nNav = new Set(filas.map(f => f.pagina).filter(x => x !== RUTA_404)).size;
const alcance = lista([nNav ? ent(nNav) + (nNav === 1 ? " página de la barra lateral" : " páginas de la barra lateral") : "",
  PAGINAS.includes(RUTA_404) ? "una ruta inexistente que Pages responde con la 404" : ""].filter(Boolean));
// Una corrida con --paginas es parcial: el título lo dice
const parcial = arg("paginas", null) ? ` · solo ${lista(PAGINAS.map(x => "`" + x + "`"))}` : "";
const http = filas.filter(f => f.estado_http !== f.estado_esperado).length, dir = filas.filter(f => !f.dir_ok).length;
const h1 = filas.filter(f => Number(f.h1) !== 1).length, saltar = filas.filter(f => !f.saltar).length, titulo = filas.filter(f => !f.titulo).length;
const ms = filas.map(f => f.ms_listo).sort((a, b) => a - b), med = ms.length ? ms[ms.length >> 1] : 0;
// Total de peticiones fallidas y sus direcciones (sin la base del sitio), para saber qué corregir
const peticiones = c => { const k = suma(c); if (!k) return "";
  const urls = [...new Set(resultados.flatMap(r => r.recursos[c === "recursos_propios" ? "propio" : "externo"].map(f => f.url.replace(BASE, "").replace(/^\/?no\/existe\//, "no/existe/"))))];
  return `${ent(k)} ${k === 1 ? "petición" : "peticiones"}: ${urls.slice(0, 6).map(u => "`" + u + "`").join(", ")}${urls.length > 6 ? "…" : ""}`; };
// Respuestas de la API de GitHub que fallaron: 403 y 429 son el límite de consultas sin token (por hora y dirección IP)
const notaApi = () => { const e = resultados.flatMap(r => r.recursos.api_github.map(f => f.estado)); if (!e.length) return "";
  const est = [...new Set(e)];
  return `. ${ent(e.length)} ${e.length === 1 ? "consulta" : "consultas"} con respuesta ${lista(est.map(String))}` + (est.every(x => x === 403 || x === 429) ? ": el límite de consultas sin token por hora" : ""); };
const fila = (que, n, total, nota = "") => `| ${que} | ${n === 0 ? "Ninguna" : ent(n)} de ${ent(total)} | ${nota} |`;
const T = filas.length;
const md = `# Auditoría del sitio publicado (Lab 15, T-137)${parcial}

Prueba automática contra **${BASE}**, la URL que revisa el docente, con su red, su service worker y la hora real.
La evaluación de T-132 y la CI prueban el sitio servido en local; esta auditoría comprueba que lo publicado se comporta
igual. Es una prueba técnica de laboratorio (\`PRUEBA_TECNICA_BOT\`), no una prueba con personas.

- **Herramienta:** [\`tools/evaluacion/auditar_publicado.mjs\`](../../tools/evaluacion/auditar_publicado.mjs) (${meta.navegador}, axe-core ${meta.axe}).
- **Fecha:** ${meta.inicio.replace("T", " ")} a ${meta.fin.slice(11)} (UTC); \`main\` en \`${meta.commit_main}\`.
- **Cobertura:** ${ent(nPag)} ${nPag === 1 ? "ruta" : "rutas"} (${alcance})
  × ${lista(MODOS.map(m => (m === "real" ? "Reales" : "DataLab")))} × ${lista(IDIOMAS)} × ${lista(ANCHOS.map(a => a + " px"))} = **${ent(T)} combinaciones**, cada una en un perfil limpio.
- **Datos:** [CSV del barrido](${PREFIJO}.csv), [detalle en JSON](${PREFIJO}.json)${rutas.length ? " y [CSV de rutas](S15_rutas_sitio_publicado_PRUEBA_TECNICA_BOT.csv)" : ""}.

## Barrido

| Comprobación | Combinaciones con problema | Nota |
|---|---|---|
${fila("Estado HTTP distinto del esperado (200; 404 en la ruta inexistente)", http, T)}
${fila("Errores de JavaScript", con("errores_js"), T)}
${fila("Errores en la consola", con("errores_consola"), T)}
${fila("Recursos propios fallidos", con("recursos_propios"), T, peticiones("recursos_propios"))}
${fila("Recursos de la CDN fallidos", con("recursos_externos"), T, peticiones("recursos_externos"))}
${fila("API de GitHub sin respuesta", con("api_github"), T, "Mejora progresiva de «Cómo funciona»: si no responde, el módulo enlaza a Actions" + notaApi())}
${fila("Violaciones de axe (WCAG 2.2 A y AA)", con("axe_reglas"), T, suma("axe_nodos") ? ent(suma("axe_nodos")) + " nodos en total" : "")}
${fila("Desborde horizontal", con("desborde"), T)}
${fila("lang o dir distintos del idioma pedido", dir, T)}
${fila("Sin título, o con más o menos de un h1", titulo + h1, T)}
${fila("«Saltar al contenido» no es el primer enlace", saltar, T)}

Tiempo hasta la vista lista (mediana de las ${ent(T)} combinaciones, con la red del equipo que auditó): ${med} ms.
Es una referencia de esta red, no una medición de rendimiento: las de CLS y LCP están en [docs/rendimiento/](../rendimiento/README.md).
${rutas.length ? `
## Rutas en el Dashboard publicado

Los casos de la Spec W14 G.5.2 (P04 de la Semana 14), repetidos sobre la URL pública. Activos tomados de \`data/\`.

| Caso | Qué se espera | Resultado |
|---|---|---|
${rutas.map(r => `| \`${r.caso}\` | ${r.esperado} | ${r.resultado === "ok" ? "Cumple" : "Falla: " + r.detalle} |`).join("\n")}
` : ""}
## Limitaciones

- Un solo navegador (${meta.navegador}) y una sola red; no reemplaza la prueba en los teléfonos de las personas.
- axe detecta una parte de los problemas de accesibilidad; el resto lo cubre la [evaluación heurística y WCAG](../evaluacion/S15_evaluacion_heuristica_WCAG.md).
- La API pública de GitHub limita las consultas sin autenticar por dirección IP; si se agota, «Cómo funciona» muestra el enlace a Actions.
`;
writeFileSync(join(DIR, NOMBRE_MD + ".md"), md, "utf8");
console.log(`\n${T} combinaciones y ${rutas.length} casos de ruta → docs/web/${PREFIJO}.{csv,json} y ${NOMBRE_MD}.md`);
