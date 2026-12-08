// tools/evaluacion/capturas_s15.mjs — evidencia de cada hallazgo de la evaluación del proyecto final (Lab 15, T-132 y T-133).
// Reproduce el hallazgo en el sitio servido en local y lo fotografía: «antes» al evaluarlo, «despues» tras corregirlo.
// Perfil limpio, «reducir movimiento» solo donde el hallazgo lo necesita, es-PE y hora fija (viernes 20-nov-2026, 10:30
// en Nueva York), para que las capturas se puedan repetir. Salida: docs/evaluacion/capturas/H-xx_<version>.png.
// Uso: node tools/evaluacion/capturas_s15.mjs --version antes|despues [--raiz <carpeta del sitio>] [H-01 H-02 …]
// Con --vistas fotografía en cambio las vistas del informe final (T-136): el módulo «Cómo funciona» con los datos reales
// y su prototipo, con la hora real (la frescura se calcula contra hoy). Salida: docs/informe/figuras/S15_<vista>.png.
import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import { mkdirSync, existsSync } from "node:fs";
import { resolve, join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import net from "node:net";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const require = createRequire(join(REPO, "tests", "package.json"));
const { chromium } = require("@playwright/test");
const VISTAS_INFORME = process.argv.includes("--vistas");
const SALIDA = join(REPO, "docs", ...(VISTAS_INFORME ? ["informe", "figuras"] : ["evaluacion", "capturas"]));
const HORA = new Date("2026-11-20T15:30:00Z").getTime();
const args = process.argv.slice(2);
const arg = (n, def) => { const i = args.indexOf("--" + n); return i >= 0 && args[i + 1] ? args[i + 1] : def; };
const VERSION = arg("version", "antes");
const RAIZ = resolve(arg("raiz", REPO));
const pedidas = args.filter((a, i) => /^H-\d+/.test(a) && !["--version", "--raiz"].includes(args[i - 1]));
const esperar = ms => new Promise(r => setTimeout(r, ms));
async function listo(p) {
  await p.waitForFunction(() => !document.documentElement.classList.contains("carga-inicial") && !document.querySelector("main[aria-busy=true]"), null, { timeout: 20000 }).catch(() => {});
  await esperar(1200);
}
/** Tab hasta que el foco cumpla la condición (como lo haría una persona con teclado). */
async function tabHasta(p, cond, max = 80) {
  for (let i = 0; i < max; i++) { await p.keyboard.press("Tab"); await esperar(40); if (await p.evaluate(cond)) return true; }
  return false;
}
// Espaciado de texto de la técnica C36 (WCAG 1.4.12), el mismo que usa evaluar_wcag.mjs
const ESPACIADO_CSS = "*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}";
const fila = (p, sel) =>p.locator(sel).first().evaluate(e => e.scrollIntoView({ block: "center" }));

/** [id, ruta, ancho, alto, opciones, acción] — opciones: { tour: el recorrido se ofrece (primera visita), movimiento: "reduce" } */
const CAPTURAS = [
  ["H-01", "index.html", 1366, 420, { movimiento: "reduce" }, async p => {
    // Con «reducir movimiento» la cinta se desplaza a mano; Tab salta de «Pausar» al contenido sin pasar por la cinta
    await tabHasta(p, () => document.activeElement && document.activeElement.id === "cinta-pausa");
    await p.keyboard.press("Tab"); await esperar(200);
    await p.locator(".cinta-ventana").evaluate(e => { e.scrollLeft = 260; });
  }],
  ["H-02", "index.html", 1366, 768, { tour: true }, async p => {
    await tabHasta(p, () => document.activeElement && document.activeElement.id === "velas-tab-g");
  }],
  ["H-03", "trading.html", 390, 844, {}, async p => {
    await tabHasta(p, () => document.activeElement && document.activeElement.matches("#form-orden button[type=submit]"));
  }],
  ["H-04", "index.html", 1366, 768, {}, async p => { await fila(p, "#tabla-universo"); await esperar(300); }],
  ["H-05a", "index.html", 1366, 768, {}, async p => { await fila(p, "#tabla-universo"); await esperar(300); }],
  ["H-05b", "comparador.html", 1366, 768, {}, async p => { await p.locator("#h-metricas").evaluate(e => e.scrollIntoView({ block: "start" })); await esperar(300); }],
  ["H-06", "recomendaciones.html", 1366, 768, {}, async p => {
    // Después de corregir, la misma vista con el filtro ▼ BAJA elegido (antes no existía)
    const baja = p.locator('#filtro-senal button[data-valor="BAJA"]');
    if (await baja.count()) { await baja.click(); await esperar(300); }
    await p.locator("#h-lista").evaluate(e => e.scrollIntoView({ block: "start" })); await p.evaluate(() => window.scrollBy(0, -80)); await esperar(300);
  }],
  ["H-07", "trading.html", 1366, 768, {}, async p => {
    await p.locator("#orden-cantidad").fill("1000");
    await p.keyboard.press("Enter"); await esperar(500);
    await p.locator("#orden-cantidad").evaluate(e => e.scrollIntoView({ block: "center" })); await esperar(200);
  }],
  ["H-08", "index.html", 1366, 768, {}, async p => { await fila(p, "#tabla-universo"); await esperar(300); }],
  ["H-09", "watchlist.html", 1366, 768, {}, async p => { await p.locator("#h-alertas").evaluate(e => e.scrollIntoView({ block: "start" })); await esperar(300); }],
  ["H-10", "ordenes.html", 1366, 768, {}, async p => {
    // Tab hasta «Desde» y una vez más: el foco pasa al segundo segmento (el mes), donde se perdía el anillo
    await tabHasta(p, () => document.activeElement && document.activeElement.id === "f-desde");
    await p.keyboard.press("Tab"); await esperar(200);
  }],
  ["H-11", "clasificacion.html", 1366, 768, {}, async p => { await p.evaluate(() => window.scrollTo(0, 240)); await esperar(300); }],
  ["H-12", "index.html", 1366, 300, {}, async () => {}],
  ["H-13", "regresion.html", 320, 640, {}, async p => {
    // 1.4.12 con el estilo de la técnica C36 y 1.4.10 a 320 px: la tabla de comprobaciones empuja la página a lo ancho
    await p.addStyleTag({ content: ESPACIADO_CSS }); await esperar(600);
    await p.locator("#verificacion table").evaluate(e => e.scrollIntoView({ block: "start" })); await esperar(300);
    console.log("H-13 desborde horizontal del documento:", await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), "px");
  }]
];

/** Vistas del informe final: [id, ruta, ancho, alto, opciones, acción]; opciones.pagina = página completa, opciones.elemento = solo ese elemento */
const VISTAS = [
  // La última ejecución de cada workflow viene de la API pública de GitHub, sin simular: se espera a que responda
  ["como_funciona_real_1366", "como-funciona.html?modo=real", 1366, 900, {}, async p => {
    await p.waitForFunction(() => document.querySelector("#ejecuciones dl, #ejecuciones p"), null, { timeout: 15000 }).catch(() => {});
  }],
  // El recorrido de los datos, como figura de arquitectura del informe
  ["flujo_real_1366", "como-funciona.html?modo=real", 1366, 900, { elemento: 'section[aria-labelledby="h-flujo"]' }, async () => {}],
  ["como_funciona_real_390", "como-funciona.html?modo=real", 390, 844, {}, async p => { await p.locator("#h-frescura").evaluate(e => e.scrollIntoView({ block: "start" })); await esperar(300); }],
  ["prototipo_como_funciona_1366", "docs/prototipos/S15_como_funciona/prototipo.html", 1366, 900, {}, async () => {}]
];

const puertoLibre = () => new Promise(ok => { const s = net.createServer(); s.listen(0, "127.0.0.1", () => { const n = s.address().port; s.close(() => ok(n)); }); });
const puerto = await puertoLibre();
const servidor = spawn("python", ["-m", "http.server", String(puerto), "--bind", "127.0.0.1", "--directory", RAIZ], { stdio: "ignore" });
await esperar(1500);
const canal = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe"].some(existsSync) ? "chrome" : "msedge";
const navegador = await chromium.launch({ channel: canal });
mkdirSync(SALIDA, { recursive: true });
try {
  for (const [id, ruta, ancho, alto, op, accion] of VISTAS_INFORME ? VISTAS : CAPTURAS) {
    if (!VISTAS_INFORME && pedidas.length && !pedidas.some(x => id.startsWith(x))) continue;
    const ctx = await navegador.newContext({ viewport: { width: ancho, height: alto }, locale: "es-PE", timezoneId: "America/Lima",
      colorScheme: "light", reducedMotion: op.movimiento || "no-preference", serviceWorkers: "block" });
    if (!VISTAS_INFORME) await ctx.addInitScript(`{ const T = ${HORA}; const D = Date; globalThis.Date = class extends D { constructor(...a) { super(...(a.length ? a : [T])); } static now() { return T; } };
      ${op.tour ? "" : 'try { localStorage.setItem("eia_tour", JSON.stringify("visto")); } catch (e) {}'} }`);
    else await ctx.addInitScript('try { localStorage.setItem("eia_tour", JSON.stringify("visto")); } catch (e) {}');
    const p = await ctx.newPage();
    await p.goto(`http://127.0.0.1:${puerto}/${ruta}${ruta.includes("?") ? "&" : "?"}lang=es-PE`);
    await listo(p);
    await accion(p);
    const archivo = join(SALIDA, VISTAS_INFORME ? `S15_${id}.png` : `${id}_${VERSION}.png`);
    if (op.elemento) await p.locator(op.elemento).screenshot({ path: archivo });
    else await p.screenshot({ path: archivo, fullPage: !!op.pagina });
    // Evidencia textual: qué tiene el foco y si una capa fija lo tapa en su centro
    const foco = await p.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return "";
      const r = e.getBoundingClientRect(), o = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return `foco en ${e.id ? "#" + e.id : e.tagName.toLowerCase()} «${(e.textContent || "").trim().slice(0, 24)}»` + (o && o !== e && !e.contains(o) ? ` · tapado en su centro por ${o.closest("[class]") ? "." + String(o.closest("[class]").getAttribute("class")).split(" ")[0] : o.tagName}` : ""); });
    console.log(VISTAS_INFORME ? "vista" : VERSION, id, foco);
    await ctx.close();
  }
} finally {
  servidor.kill();
  await navegador.close();
}
