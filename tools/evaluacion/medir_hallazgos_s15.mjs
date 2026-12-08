// tools/evaluacion/medir_hallazgos_s15.mjs — métrica propia de cada hallazgo de la evaluación del proyecto final (Lab 15,
// T-133, línea B): la misma medida sobre el sitio evaluado («antes») y sobre el corregido («despues»), TRES veces cada una,
// en un contexto limpio cada vez (sin service worker, es-PE, Edge o Chrome sin interfaz, sitio servido en 127.0.0.1).
// Salida en el formato largo de la plantilla del docente (pagina,metrica,repeticion,antes,despues,unidad,fecha,equipo_y_red):
// docs/rendimiento/S15_mediciones_hallazgos_PRUEBA_TECNICA_BOT.csv. Es una prueba técnica de laboratorio (rótulo
// PRUEBA_TECNICA_BOT): mide el sitio, no a personas. Ninguna cifra se escribe a mano: todas se leen del navegador.
// Uso: node tools/evaluacion/medir_hallazgos_s15.mjs --antes <carpeta del sitio evaluado> [--despues .] [--repeticiones 3]
import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import { writeFileSync, existsSync, mkdirSync } from "node:fs";
import { resolve, join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import net from "node:net";
import os from "node:os";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const require = createRequire(join(REPO, "tests", "package.json"));
const { chromium } = require("@playwright/test");
const AXE = join(REPO, "tests", "node_modules", "axe-core", "axe.min.js");
const args = process.argv.slice(2);
const arg = (n, def) => { const i = args.indexOf("--" + n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : def; };
const RAICES = { antes: arg("antes", null), despues: resolve(arg("despues", REPO)) };
if (!RAICES.antes) { console.error("Falta --antes <carpeta del sitio evaluado> (p. ej., un worktree del commit evaluado)"); process.exit(1); }
RAICES.antes = resolve(RAICES.antes);
const REPETICIONES = Number(arg("repeticiones", "3"));
const SALIDA = join(REPO, "docs", "rendimiento", "S15_mediciones_hallazgos_PRUEBA_TECNICA_BOT.csv");
const ESPACIADO_C36 = "*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}";
const esperar = ms => new Promise(r => setTimeout(r, ms));
/* H-05: cuándo termina la carga inicial (html.carga-inicial fuera: el contenido de main se muestra) y el LCP. Mientras
   dura la carga inicial el CSS oculta main salvo el título y el subtítulo, así que el LCP solo ve lo que ya se muestra. */
const TIEMPOS = "window.__t={contenido:0,lcp:0,visto:false};try{new PerformanceObserver(l=>{for(const e of l.getEntries())__t.lcp=e.startTime})"
  + ".observe({type:'largest-contentful-paint',buffered:true})}catch(e){}"
  + "const __s=setInterval(()=>{const h=document.documentElement;if(!h)return;if(h.classList.contains('carga-inicial'))__t.visto=true;"
  + "else if(__t.visto){__t.contenido=performance.now();clearInterval(__s)}},10);";

async function listo(p) {
  await p.waitForFunction(() => !document.documentElement.classList.contains("carga-inicial") && !document.querySelector("main[aria-busy=true]"), null, { timeout: 20000 }).catch(() => {});
  await p.waitForLoadState("networkidle").catch(() => {});
  await esperar(600);
}
/** Tab hasta que el foco cumpla la condición (como una persona con teclado). */
async function tabHasta(p, cond, max = 90) {
  for (let i = 0; i < max; i++) { await p.keyboard.press("Tab"); if (await p.evaluate(cond)) return true; }
  return false;
}
/** Alto (px) del elemento enfocado que tapa la capa fija; 0 si no se cruzan. */
const altoTapado = (p, capa) => p.evaluate(sel => {
  const c = document.querySelector(sel); if (!c) return 0;
  const r = document.activeElement.getBoundingClientRect(), k = c.getBoundingClientRect();
  if (r.right <= k.left || r.left >= k.right) return 0;
  return Math.max(0, Math.round(Math.min(r.bottom, k.bottom) - Math.max(r.top, k.top)));
}, capa);
/** Diferencia (px) entre el rótulo más alto y el más bajo de una fila de campos. */
const desnivel = (p, sel) => p.locator(sel).evaluateAll(ls => { const t = ls.map(l => l.getBoundingClientRect().top); return t.length < 2 ? NaN : Math.round(Math.max(...t) - Math.min(...t)); });

/** [hallazgo, página, ancho, alto, opciones, métrica, unidad, medir(p) → número]. opciones: tour (primera visita), movimiento,
    init (script que corre antes que los de la página). */
const MEDIDAS = [
  ["H-01", "index.html", 1366, 768, { movimiento: "reduce" }, "Nodos con la regla de axe scrollable-region-focusable, con «reducir movimiento»", "nodos", async p => {
    await p.addScriptTag({ path: AXE });
    return p.evaluate(async () => (await window.axe.run(document, { runOnly: ["scrollable-region-focusable"] })).violations.reduce((s, v) => s + v.nodes.length, 0));
  }],
  ["H-02", "index.html", 1366, 768, { tour: true }, "Alto de la pestaña «Gráfico» enfocada que tapa la franja «¿Primera vez aquí?»", "px", async p => {
    if (!await tabHasta(p, () => document.activeElement && document.activeElement.id === "velas-tab-g")) return NaN;
    await esperar(300);
    return altoTapado(p, ".franja-tour");
  }],
  ["H-03", "trading.html", 390, 844, {}, "Alto de «Enviar orden» enfocado que tapa la franja «SIMULACIÓN»", "px", async p => {
    if (!await tabHasta(p, () => document.activeElement && document.activeElement.matches("#form-orden button[type=submit]"))) return NaN;
    await esperar(300);
    return altoTapado(p, ".franja-sim");
  }],
  ["H-04", "index.html", 1366, 768, {}, "Enlaces de la barra lateral que le dicen al lector de pantalla que el módulo usa modelos de IA", "enlaces", async p =>
    p.locator("#nav-modulos a").evaluateAll(as => as.filter(a => {
      // Nombre o descripción accesible con texto: aria-label, o el texto (no oculto) de lo que referencia aria-describedby
      const ref = (a.getAttribute("aria-describedby") || "").split(/\s+/).map(id => id && document.getElementById(id)).filter(Boolean);
      return ref.some(e => e.textContent.trim()) || /IA|AI/.test(a.getAttribute("aria-label") || "");
    }).length)],
  ["H-05", "activo.html", 1366, 768, { init: TIEMPOS }, "Tiempo hasta que Detalle de activo muestra su contenido (fin de la carga inicial)", "ms", async p =>
    p.evaluate(() => Math.round(window.__t.contenido) || NaN)],
  ["H-05", "activo.html", 1366, 768, { init: TIEMPOS }, "LCP de Detalle de activo", "ms", async p =>
    p.evaluate(() => Math.round(window.__t.lcp) || NaN)],
  ["H-07", "trading.html", 1366, 768, {}, "El error de efectivo insuficiente dice cuántas acciones sí alcanzan (1 = sí, 0 = no)", "sí/no", async p => {
    // El máximo se calcula aquí desde los mismos JSON que lee la página (10: último precio; 11: efectivo de la demo)
    const max = await p.evaluate(async () => {
      const c10 = await (await fetch("data/10_dashboard_mercado.json")).json(), c11 = await (await fetch("data/11_watchlist_alertas_portafolio_demo.json")).json();
      const tk = document.querySelector("#orden-activo").value, a = c10.find(x => x.ticker === tk);
      return Math.floor(c11.portafolio_demo.efectivo / a.ultimo);
    });
    await p.locator("#orden-cantidad").fill(String(max + 1));
    await p.locator("#form-orden button[type=submit]").click();
    await esperar(300);
    return (await p.locator("#orden-cantidad-error").textContent()).includes(String(max)) ? 1 : 0;
  }],
  ["H-06", "recomendaciones.html", 1366, 768, {}, "Tarjetas que se recorren para revisar solo las recomendaciones BAJA", "tarjetas", async p => {
    const filtro = p.locator('#filtro-senal button[data-valor="BAJA"]');
    // Antes no hay filtro por señal: hay que recorrer la lista entera
    if (await filtro.count()) { await filtro.click(); await esperar(300); }
    return p.locator("#tarjetas .reco").count();
  }],
  ["H-08", "index.html", 1366, 768, {}, "Desborde horizontal de la tabla del universo", "px", async p =>
    p.locator("#tabla-universo").evaluate(t => { const w = t.closest(".tw") || t.parentElement; return Math.max(0, w.scrollWidth - w.clientWidth); })],
  ["H-09", "watchlist.html", 1366, 768, {}, "Desnivel entre los rótulos de «Nueva alerta» (Activo, Condición y Umbral)", "px", async p =>
    desnivel(p, "#form-alerta div > label[for]")], // antes el formulario era la fila; después, la fila va dentro
  ["H-09", "trading.html", 1366, 768, {}, "Desnivel entre los rótulos de la orden con el error de cantidad a la vista", "px", async p => {
    await p.locator("#orden-cantidad").fill("0");
    await p.locator("#form-orden button[type=submit]").click();
    await esperar(300);
    return desnivel(p, "#form-orden .row > div > label");
  }],
  ["H-10", "ordenes.html", 1366, 768, {}, "Grosor del contorno de foco en «Desde» con el foco en su segundo segmento (el mes)", "px", async p => {
    if (!await tabHasta(p, () => document.activeElement && document.activeElement.id === "f-desde")) return NaN;
    await p.keyboard.press("Tab"); // del día al mes, dentro del mismo campo
    if (!await p.evaluate(() => document.activeElement && document.activeElement.id === "f-desde")) return NaN;
    return p.evaluate(() => { const s = getComputedStyle(document.activeElement); return s.outlineStyle === "none" ? 0 : parseFloat(s.outlineWidth) || 0; });
  }],
  ["H-11", "clasificacion.html", 1366, 768, {}, "Códigos de pauta de la ficha de la IA con su explicación en la página", "códigos", async p =>
    p.locator(".ficha-ia abbr[title]").count()],
  ["H-12", "index.html", 1366, 768, {}, "Botones de datos (DataLab y Reales Yahoo) con descripción accesible", "botones", async p =>
    p.locator("[data-modo]").evaluateAll(bs => bs.filter(b => (b.getAttribute("aria-describedby") || "").split(/\s+/).some(id => id && document.getElementById(id) && document.getElementById(id).textContent.trim())).length)],
  ["H-13", "regresion.html", 320, 640, {}, "Desborde horizontal del documento a 320 px con el espaciado de texto de la técnica C36", "px", async p => {
    await p.addStyleTag({ content: ESPACIADO_C36 }); await esperar(600);
    return p.evaluate(() => Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth));
  }]
];

const puertoLibre = () => new Promise(ok => { const s = net.createServer(); s.listen(0, "127.0.0.1", () => { const n = s.address().port; s.close(() => ok(n)); }); });
async function esperarServidor(url) {
  for (let i = 0; i < 60; i++) { try { if ((await fetch(url)).ok) return; } catch (e) { /* aún no responde */ } await esperar(250); }
  throw new Error("El servidor no respondió: " + url);
}
const canal = process.env.MEDIR_CANAL || (["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe"].some(existsSync) ? "chrome" : "msedge");
const servidores = {}, base = {};
for (const v of ["antes", "despues"]) {
  const puerto = await puertoLibre();
  servidores[v] = spawn("python", ["-m", "http.server", String(puerto), "--bind", "127.0.0.1", "--directory", RAICES[v]], { stdio: "ignore" });
  base[v] = `http://127.0.0.1:${puerto}/`;
}
const navegador = await chromium.launch({ headless: true, channel: canal });
const equipo = `${canal} ${navegador.version()}; ${((os.cpus()[0] || {}).model || "CPU sin nombre").trim()}; ${os.type()} ${os.release()}; sitio servido en 127.0.0.1 (sin red externa)`;
const filas = [];
try {
  for (const v of ["antes", "despues"]) await esperarServidor(base[v]);
  for (const [id, ruta, ancho, alto, op, metrica, unidad, medir] of MEDIDAS) for (let rep = 1; rep <= REPETICIONES; rep++) {
    const valor = {};
    for (const v of ["antes", "despues"]) {
      const ctx = await navegador.newContext({ viewport: { width: ancho, height: alto }, locale: "es-PE", timezoneId: "America/Lima",
        colorScheme: "light", reducedMotion: op.movimiento || "no-preference", serviceWorkers: "block" });
      if (!op.tour) await ctx.addInitScript('try { localStorage.setItem("eia_tour", JSON.stringify("visto")); } catch (e) {}');
      if (op.init) await ctx.addInitScript(op.init);
      const p = await ctx.newPage();
      await p.goto(`${base[v]}${ruta}?lang=es-PE`);
      await listo(p);
      valor[v] = await medir(p);
      await ctx.close();
    }
    filas.push({ pagina: ruta, metrica: `${id} · ${metrica} · ${ancho} px`, repeticion: rep, antes: valor.antes, despues: valor.despues, unidad,
      fecha: new Date().toISOString().slice(0, 10), equipo_y_red: equipo });
    console.log(`${id} ${ruta} ${ancho}px #${rep}: antes ${valor.antes} → después ${valor.despues} ${unidad}`);
  }
} finally {
  await navegador.close();
  for (const s of Object.values(servidores)) s.kill();
}
const cols = ["pagina", "metrica", "repeticion", "antes", "despues", "unidad", "fecha", "equipo_y_red"];
const celda = x => { const s = x == null || (typeof x === "number" && !Number.isFinite(x)) ? "" : String(x); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
mkdirSync(dirname(SALIDA), { recursive: true });
writeFileSync(SALIDA, "\uFEFF" + [cols.join(","), ...filas.map(f => cols.map(c => celda(f[c])).join(","))].join("\n") + "\n", "utf8");
console.log(`\n${filas.length} filas → ${SALIDA}`);
