// tools/evaluacion/evaluar_wcag.mjs — barrido automático de criterios WCAG 2.2 AA para la evaluación del proyecto final (Lab 15,
// línea A, T-132). Apoya la evaluación heurística: no la reemplaza. Lo que una máquina puede comprobar, se comprueba aquí
// en todas las páginas; lo demás (comprensión, lenguaje, flujo) lo revisa el evaluador en el sitio.
//
// Por cada página (las de la barra lateral + 404), modo (DataLab y Reales), idioma (es-PE, en-US, ar-EG) y ancho
// (1366 y 390 px) mide, en un contexto limpio:
//   - axe-core con las etiquetas wcag2a, wcag2aa, wcag21a, wcag21aa y wcag22aa (y en tema oscuro, en es-PE);
//   - lang y dir del documento (3.1.1), título (2.4.2), un solo h1, enlace «Saltar al contenido» primero (2.4.1);
//   - desborde horizontal; a 1366 px además el reflujo a 320 px (1.4.10);
//   - objetivos menores de 24 × 24 px sin el espacio de la excepción (2.5.8);
//   - foco visible (2.4.7) y foco no tapado por la cabecera fija u otra capa (2.4.11) en los primeros 40 Tab;
//   - espaciado de texto (1.4.12): con el estilo de la técnica C36, texto recortado por un contenedor;
//   - errores de JavaScript y recursos fallidos.
// Es una prueba técnica de laboratorio (rotulada PRUEBA_TECNICA_BOT): no son datos de personas.
//
// Uso: node tools/evaluacion/evaluar_wcag.mjs [--raiz <carpeta del sitio>] [--salida <prefijo>] [--paginas a,b] [--modos profesor,real]
//      [--idiomas es-PE,en-US,ar-EG] [--anchos 1366,390]
// Salida: docs/evaluacion/datos/<prefijo>.json (detalle) y <prefijo>.csv (una fila por combinación).
import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import { writeFileSync, existsSync, mkdirSync } from "node:fs";
import { resolve, join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import net from "node:net";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const require = createRequire(join(REPO, "tests", "package.json"));
const { chromium } = require("@playwright/test");
const AXE = join(REPO, "tests", "node_modules", "axe-core", "axe.min.js");

const arg = (n, def) => { const i = process.argv.indexOf("--" + n); return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[i + 1] : def; };
const RAIZ = resolve(arg("raiz", REPO));
const PREFIJO = arg("salida", "S15_barrido_wcag_PRUEBA_TECNICA_BOT");
const MODOS = arg("modos", "profesor,real").split(",");
const IDIOMAS = arg("idiomas", "es-PE,en-US,ar-EG").split(",");
const ANCHOS = arg("anchos", "1366,390").split(",").map(Number);
const ALTO = { 1366: 768, 390: 844 };
const DIR_ESPERADO = { "ar-EG": "rtl", "he-IL": "rtl" };
const ETIQUETAS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
// Hora fija (viernes 20-nov-2026, 10:30 en Nueva York) para que el estado del mercado y las fechas se puedan repetir
const HORA = new Date("2026-11-20T15:30:00Z").getTime();

function paginas() {
  const pedidas = arg("paginas", null);
  if (pedidas) return pedidas.split(",");
  const comun = require(join(RAIZ, "js", "common.js"));
  return (comun.PAGINAS_NAV || comun.PAGES).map(p => p[0].replace(/\.html$/, "")).concat(existsSync(join(RAIZ, "404.html")) ? ["404"] : []);
}
const canal = () => process.env.MEDIR_CANAL || (["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe"].some(existsSync) ? "chrome" : "msedge");
const puertoLibre = () => new Promise(ok => { const s = net.createServer(); s.listen(0, "127.0.0.1", () => { const p = s.address().port; s.close(() => ok(p)); }); });
async function esperarServidor(url) {
  for (let i = 0; i < 60; i++) { try { if ((await fetch(url)).ok) return; } catch (e) { /* aún no responde */ } await new Promise(r => setTimeout(r, 250)); }
  throw new Error("El servidor no respondió: " + url);
}
async function listo(p) {
  await p.waitForFunction(() => !document.documentElement.classList.contains("carga-inicial") && !document.querySelector("main[aria-busy=true]"), null, { timeout: 20000 }).catch(() => {});
  await p.waitForTimeout(1200);
}

/* ── Comprobaciones que corren dentro de la página (funciones puras sobre el DOM) ── */
// Selector corto y legible para la evidencia
const SELECTOR = `const sel = e => { if (!e || e.nodeType !== 1) return "?"; if (e.id) return "#" + e.id;
  const c = typeof e.className === "string" && e.className.trim() ? "." + e.className.trim().split(/\\s+/).slice(0, 2).join(".") : "";
  const padre = e.parentElement && e.parentElement !== document.body ? sel(e.parentElement) + " > " : "";
  return (padre.length > 80 ? "" : padre) + e.tagName.toLowerCase() + c; };`;
const ESTRUCTURA = `() => { ${SELECTOR}
  const html = document.documentElement, foco = [...document.querySelectorAll("a[href],button,input,select,textarea,[tabindex]")].filter(e => e.tabIndex >= 0 && e.getClientRects().length);
  const primero = foco[0];
  return { lang: html.lang, dir: html.dir || "ltr", titulo: document.title, h1: document.querySelectorAll("h1").length,
    saltar: !!(primero && primero.matches("a[href^='#']") && document.querySelector(primero.getAttribute("href"))), primero: primero ? (primero.textContent || "").trim().slice(0, 40) : "",
    desborde: Math.max(0, html.scrollWidth - html.clientWidth) }; }`;
// 2.5.8: objetivo < 24 px que además no tiene 24 px de espacio libre (círculo de 24 px centrado que no toque otro objetivo).
// Se excluyen los enlaces dentro de un párrafo de texto (excepción «en línea») y los controles nativos sin estilo.
const OBJETIVOS = `() => { ${SELECTOR}
  const todos = [...document.querySelectorAll("a[href],button,input:not([type=hidden]),select,textarea,[role=button],[role=link],[role=checkbox],[role=radio],[role=tab],[role=switch],[role=option],[tabindex='0']")]
    .filter(e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== "hidden" && !e.closest("[hidden],[aria-hidden=true]"); });
  const rects = todos.map(e => e.getBoundingClientRect());
  const enLinea = e => e.tagName === "A" && e.closest("p,li,td,dd,figcaption") && getComputedStyle(e).display === "inline";
  const malos = [];
  todos.forEach((e, i) => { const r = rects[i]; if (r.width >= 24 && r.height >= 24) return; if (enLinea(e)) return;
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const choca = rects.some((o, j) => { if (j === i) return false; const dx = Math.max(o.left - cx, 0, cx - o.right), dy = Math.max(o.top - cy, 0, cy - o.bottom); return Math.hypot(dx, dy) < 12; });
    if (choca) malos.push(sel(e) + " " + Math.round(r.width) + "×" + Math.round(r.height) + " «" + ((e.getAttribute("aria-label") || e.textContent || "").trim().slice(0, 24)) + "»"); });
  return malos; }`;
// 2.4.7 y 2.4.11 sobre el elemento con foco
const FOCO = `() => { ${SELECTOR}
  const e = document.activeElement; if (!e || e === document.body) return null;
  const s = getComputedStyle(e), r = e.getBoundingClientRect();
  const visible = (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0) || (s.boxShadow && s.boxShadow !== "none");
  // Puntos de muestra dentro del elemento: si ninguno lo devuelve a él (o a un hijo), una capa lo tapa por completo
  const pts = [[0.5, 0.5], [0.15, 0.5], [0.85, 0.5], [0.5, 0.2], [0.5, 0.8]].map(([fx, fy]) => [r.left + r.width * fx, r.top + r.height * fy])
    .filter(([x, y]) => x >= 0 && y >= 0 && x < innerWidth && y < innerHeight);
  const tapadoPor = pts.length ? pts.map(([x, y]) => document.elementFromPoint(x, y)).filter(o => o && o !== e && !e.contains(o) && !o.contains(e)) : [];
  const tapado = pts.length > 0 && tapadoPor.length === pts.length;
  return { sel: sel(e), texto: ((e.getAttribute("aria-label") || e.textContent || e.value || "").trim()).slice(0, 30), visible, tapado,
    capa: tapado ? sel(tapadoPor[0]) : "", fuera: pts.length === 0 }; }`;
// 1.4.12: estilo de la técnica C36 de WCAG y búsqueda de texto recortado
const ESPACIADO_CSS = "*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}";
const RECORTE = `() => { ${SELECTOR}
  const out = [];
  for (const e of document.querySelectorAll("body *")) {
    if (!e.childNodes.length || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
    let p = e;
    for (let k = 0; p && k < 4; k++, p = p.parentElement) {
      const s = getComputedStyle(p);
      const caja = p.getBoundingClientRect();
      // El texto solo para lectores de pantalla (1 × 1 px) está recortado a propósito
      if (caja.width <= 2 || caja.height <= 2 || s.clip.startsWith("rect(0") || s.clipPath.startsWith("inset(50%")) break;
      if (/hidden|clip/.test(s.overflowX + s.overflowY) && s.textOverflow !== "ellipsis" && (p.scrollWidth > p.clientWidth + 2 || p.scrollHeight > p.clientHeight + 2) && p.clientHeight > 0
        && !p.matches(".sr-only,.visually-hidden,[class*=cinta],[class*=ticker],canvas,svg") && p.getClientRects().length) {
        out.push(sel(p) + " «" + e.textContent.trim().slice(0, 30) + "»"); break;
      }
    }
    if (out.length >= 15) break;
  }
  return [...new Set(out)]; }`;

async function axe(p) {
  await p.addScriptTag({ path: AXE });
  return p.evaluate(async tags => (await window.axe.run(document, { runOnly: { type: "tag", values: tags }, resultTypes: ["violations"] }))
    .violations.map(v => ({ id: v.id, impacto: v.impact, nodos: v.nodes.length, ejemplo: v.nodes.slice(0, 3).map(n => n.target.join(" ")) })), ETIQUETAS);
}

const lista = paginas();
const puerto = await puertoLibre();
const servidor = spawn("python", ["-m", "http.server", String(puerto), "--bind", "127.0.0.1", "--directory", RAIZ], { stdio: "ignore" });
const BASE = `http://127.0.0.1:${puerto}/`;
const navegador = await chromium.launch({ headless: true, channel: canal() });
const resultados = [];
try {
  await esperarServidor(BASE);
  for (const pagina of lista) for (const modo of MODOS) for (const idioma of IDIOMAS) for (const ancho of ANCHOS) {
    const ctx = await navegador.newContext({ viewport: { width: ancho, height: ALTO[ancho] || 800 }, locale: idioma, timezoneId: "America/Lima",
      colorScheme: "light", reducedMotion: "reduce", serviceWorkers: "block" });
    await ctx.addInitScript(`{ const T = ${HORA}; const D = Date; globalThis.Date = class extends D { constructor(...a) { super(...(a.length ? a : [T])); } static now() { return T; } };
      try { localStorage.setItem("eia_tour", JSON.stringify("visto")); } catch (e) {} }`);
    const p = await ctx.newPage();
    const errores = [], fallidos = [];
    p.on("pageerror", e => errores.push(e.message.slice(0, 160)));
    p.on("response", r => { if (r.status() >= 400 && !/favicon/.test(r.url())) fallidos.push(r.status() + " " + r.url().replace(BASE, "")); });
    const url = `${BASE}${pagina}.html?lang=${idioma}${modo === "real" ? "&modo=real" : ""}`;
    await p.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 });
    await listo(p);
    const r = { pagina: pagina + ".html", modo, idioma, ancho, url: url.replace(BASE, ""), ...(await p.evaluate(`(${ESTRUCTURA})()`)) };
    r.dir_ok = r.dir === (DIR_ESPERADO[idioma] || "ltr") && r.lang === idioma;
    r.axe = await axe(p);
    r.objetivos = await p.evaluate(`(${OBJETIVOS})()`);
    // Foco: solo en es-PE y DataLab (el foco no depende del idioma ni del modo), a los dos anchos
    if (idioma === "es-PE" && modo === "profesor") {
      const vistos = [];
      await p.locator("body").click({ position: { x: 1, y: 1 } }).catch(() => {});
      await p.evaluate(() => { document.activeElement && document.activeElement.blur && document.activeElement.blur(); window.scrollTo(0, 0); });
      for (let i = 0; i < 40; i++) {
        await p.keyboard.press("Tab"); await p.waitForTimeout(60);
        const f = await p.evaluate(`(${FOCO})()`);
        if (f) vistos.push(f);
      }
      r.foco_sin_indicador = [...new Set(vistos.filter(f => !f.visible).map(f => f.sel + " «" + f.texto + "»"))];
      r.foco_tapado = [...new Set(vistos.filter(f => f.tapado).map(f => f.sel + " «" + f.texto + "» bajo " + f.capa))];
      // Tema oscuro: axe otra vez (contraste)
      await p.evaluate(() => { localStorage.setItem("eia_theme", "dark"); });
      await p.reload({ waitUntil: "domcontentloaded" }); await listo(p);
      r.axe_oscuro = await axe(p);
      await p.evaluate(() => { localStorage.setItem("eia_theme", "light"); });
      if (ancho === 1366) {
        // 1.4.12 espaciado de texto y 1.4.10 reflujo a 320 px
        await p.reload({ waitUntil: "domcontentloaded" }); await listo(p);
        await p.addStyleTag({ content: ESPACIADO_CSS }); await p.waitForTimeout(400);
        r.espaciado_recortes = await p.evaluate(`(${RECORTE})()`);
        await p.setViewportSize({ width: 320, height: 640 }); await p.waitForTimeout(800);
        r.reflujo_320_espaciado = await p.evaluate("Math.max(0,document.documentElement.scrollWidth-document.documentElement.clientWidth)");
        await p.reload({ waitUntil: "domcontentloaded" }); await listo(p);
        r.reflujo_320 = await p.evaluate("Math.max(0,document.documentElement.scrollWidth-document.documentElement.clientWidth)");
      }
    }
    r.errores_js = errores; r.recursos_error = [...new Set(fallidos)];
    resultados.push(r);
    const nAxe = r.axe.reduce((s, v) => s + v.nodos, 0);
    console.log(`${r.pagina} ${modo} ${idioma} ${ancho}px · axe ${r.axe.length}/${nAxe}${r.axe_oscuro ? " · oscuro " + r.axe_oscuro.length : ""} · <24 ${r.objetivos.length} · desborde ${r.desborde}`
      + (r.reflujo_320 != null ? ` · 320px ${r.reflujo_320}` : "") + (r.foco_sin_indicador ? ` · foco sin indicador ${r.foco_sin_indicador.length} · tapado ${r.foco_tapado.length}` : "")
      + (r.espaciado_recortes ? ` · recortes ${r.espaciado_recortes.length}` : "") + ` · lang/dir ${r.dir_ok ? "ok" : r.lang + "/" + r.dir} · errores ${errores.length}/${r.recursos_error.length}`);
    await ctx.close();
  }
} finally {
  await navegador.close();
  servidor.kill();
}

const DIR = join(REPO, "docs", "evaluacion", "datos");
mkdirSync(DIR, { recursive: true });
const meta = { herramienta: "tools/evaluacion/evaluar_wcag.mjs", fecha: new Date().toISOString().slice(0, 19), navegador: canal(), axe: require(join(REPO, "tests", "node_modules", "axe-core", "package.json")).version,
  etiquetas_axe: ETIQUETAS, rotulo: "PRUEBA_TECNICA_BOT", nota: "Barrido automático de laboratorio; no son datos de personas." };
writeFileSync(join(DIR, PREFIJO + ".json"), JSON.stringify({ meta, resultados }, null, 1) + "\n", "utf8");
const COL = ["pagina", "modo", "idioma", "ancho", "lang", "dir", "dir_ok", "titulo", "h1", "saltar", "desborde", "reflujo_320", "reflujo_320_espaciado",
  "axe_reglas", "axe_nodos", "axe_ids", "axe_oscuro_reglas", "axe_oscuro_ids", "objetivos_24", "foco_sin_indicador", "foco_tapado", "espaciado_recortes", "errores_js", "recursos_error", "rotulo"];
const celda = v => { const s = v == null ? "" : String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
const filas = resultados.map(r => ({ ...r, axe_reglas: r.axe.length, axe_nodos: r.axe.reduce((s, v) => s + v.nodos, 0), axe_ids: r.axe.map(v => v.id).join(" "),
  axe_oscuro_reglas: r.axe_oscuro ? r.axe_oscuro.length : "", axe_oscuro_ids: r.axe_oscuro ? r.axe_oscuro.map(v => v.id).join(" ") : "",
  objetivos_24: r.objetivos.length, foco_sin_indicador: r.foco_sin_indicador ? r.foco_sin_indicador.length : "", foco_tapado: r.foco_tapado ? r.foco_tapado.length : "",
  espaciado_recortes: r.espaciado_recortes ? r.espaciado_recortes.length : "", errores_js: r.errores_js.length, recursos_error: r.recursos_error.length, rotulo: "PRUEBA_TECNICA_BOT" }));
writeFileSync(join(DIR, PREFIJO + ".csv"), "\uFEFF" + [COL.join(","), ...filas.map(f => COL.map(c => celda(f[c])).join(","))].join("\n") + "\n", "utf8");
console.log(`\n${resultados.length} combinaciones → docs/evaluacion/datos/${PREFIJO}.{json,csv}`);
