// tools/informe/generar_informe_s15.cjs — cuerpo del INFORME FINAL del proyecto (Lab 15, Spec v3 F.5, entregable 6):
// arquitectura, cambios propios, evaluación, mediciones antes/después, módulo nuevo, temas del curso, despliegue y uso
// de IA. Las cifras se leen de los CSV, de los JSON, de los workflows, de git y de las pruebas: nada escrito a mano.
// Los textos del módulo «Cómo funciona» salen de su propio modelo de vista y de locales/es-PE.json, así que el informe
// dice lo mismo que el sitio.
// Requiere el paquete npm «docx» (fuera del repo; pásalo con NODE_PATH) y git. Corre las pruebas unitarias para contarlas.
// Uso: NODE_PATH=<carpeta>/node_modules node tools/informe/generar_informe_s15.cjs <cuerpo.docx>
// Antes, si cambian las mediciones: python tools/evaluacion/resumen_mediciones_s15.py y python tools/informe/figuras_s15.py.
// Después: powershell -File tools/informe/unir_final.ps1 -Cuerpo <cuerpo.docx> -Titulo "Informe final del proyecto"
//          -Semana 15 -Salida docs/informe/S15_EquipoA_Informe_Final  (carátula del curso + cuerpo, DOCX y PDF con Word)
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const { Document, Packer, Paragraph, AlignmentType, TableOfContents, PageBreak } = require("docx");

const RAIZ = path.resolve(__dirname, "..", "..");
const SALIDA = process.argv[2];
if (!SALIDA) { console.error("Uso: node tools/informe/generar_informe_s15.cjs <cuerpo.docx>"); process.exit(1); }
const { leerTxt, leer, existe, csv, mediana, n, ent, lista, GRANATE, run, p, h1, h2, vineta, enlace, codigo, figura, figuras, tabla,
  numeracion, estilos, pagina, contadores } = require("./docx_comun.cjs")(RAIZ);

/* ── Fuentes ── */
const git = (...a) => execFileSync("git", a, { cwd: RAIZ, encoding: "utf8" }).trim();
const URL_REPO = leerTxt("js/common.js").match(/EIA\.REPO = "([^"]+)"/)[1];
const [, DUENO, NOMBRE] = URL_REPO.match(/github\.com\/([^/]+)\/([^/]+)/);
const URL_SITIO = `https://${DUENO.toLowerCase()}.github.io/${NOMBRE}/`, URL_ACTIONS = URL_REPO + "/actions";
const ES = leer("locales/es-PE.json"), IDIOMAS = leer("locales/index.json").idiomas;
const NAV = require(path.join(RAIZ, "js", "common.js")).PAGINAS_NAV;
const COMO = require(path.join(RAIZ, "js", "como-funciona.js"));
const META = leer("data_real/meta.json"), CORTES = COMO.cortes(leer("data_real/cortes/index.json"));
const ARCHIVOS_DATOS = fs.readdirSync(path.join(RAIZ, "data")).filter(f => /^\d\d_.*\.json$/.test(f));
const fechaLarga = iso => new Date(iso + "T12:00:00Z").toLocaleDateString("es-PE", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const sinMd = s => s.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/`/g, "").replace(/\*\*/g, "").trim();
const celdas = fila => fila.replace(/^\||\|$/g, "").split("|").map(c => c.trim());

/** Texto de la interfaz en es-PE, con plural e Intl, como EIA.t en el navegador. */
const PLURAL = new Intl.PluralRules("es-PE");
function t(clave, params = {}) {
  let v = clave.split(".").reduce((o, k) => (o ? o[k] : undefined), ES);
  if (v && typeof v === "object") v = v[PLURAL.select(params.n ?? 0)] ?? v.other;
  if (typeof v !== "string") throw new Error("Falta la clave " + clave);
  return v.replace(/\{(\w+)\}/g, (_, k) => (typeof params[k] === "number" ? ent(params[k]) : String(params[k] ?? "—")));
}
const nombrePagina = archivo => { const c = archivo.replace(/\.html$/, ""); return ES.nav[c === "index" ? "dashboard" : c] || c; };

/* ── Historial: etapas del proyecto entre las etiquetas de partida ── */
const commitDe = ref => git("rev-parse", "--short", ref + "^{commit}");
const prsEn = rango => git("log", "--merges", "--format=%s", rango).split("\n")
  .map(s => (s.match(/^Merge pull request #(\d+)/) || [])[1]).filter(Boolean).map(Number).sort((a, b) => a - b);
const INICIO = git("rev-list", "--max-parents=0", "HEAD").split("\n").pop();
const ETAPAS = [
  ["Semana 13: sistema web integrado", INICIO, "i18n-antes", "Núcleo, módulos de la base, accesibilidad avanzada (cámara, voz y barrido), datos reales con el pipeline y el bot, e informe de la Semana 13"],
  ["Lab 13 e iteración 2", "i18n-antes", "w14-antes", `Internacionalización en ${ent(IDIOMAS.length)} idiomas con RTL e interfaz completa: barra lateral, detalle de activo, comparador, historial, notificaciones, Perfil, Ayuda y Acerca de`],
  ["Semana 14: versión final", "w14-antes", "w15-antes", "CLS 0, estado en la URL e historial, Recomendaciones, aceleradores, modelo conceptual, PWA, entregables y video de la Semana 14"],
  ["Semana 15: proyecto final", "w15-antes", "HEAD", "«Modo DataLab», evaluación heurística y WCAG, correcciones con antes y después, módulo «Cómo funciona», README y este informe"]
].map(([etapa, desde, hasta, que]) => {
  const prs = prsEn(desde === INICIO ? hasta : `${desde}..${hasta}`);
  const corto = r => (r === INICIO ? git("rev-parse", "--short", r) : r === "HEAD" ? "rama actual" : `${r} (${commitDe(r)})`);
  return [etapa, `${corto(desde)} → ${corto(hasta)}`, prs.length ? `${ent(prs.length)} (#${prs[0]}–#${prs[prs.length - 1]})` : "—", que];
});
const PARTIDA = commitDe("w15-antes");

/* ── Línea A: evaluación ── */
const HALL = csv("docs/evaluacion/S15_hallazgos_evaluacion_IA.csv");
const BARRIDO = csv("docs/evaluacion/datos/S15_barrido_wcag_PRUEBA_TECNICA_BOT.csv");
const distintos = k => [...new Set(BARRIDO.map(f => f[k]))];
const porSev = s => HALL.filter(h => +h.severidad_0_4 === s).length;
const SEVERIDADES = [...new Set(HALL.map(h => +h.severidad_0_4))].sort((a, b) => b - a);
const VERIFICADOS = HALL.filter(h => /^Sí/.test(h.verificado));
const PENDIENTES = HALL.filter(h => !/^Sí/.test(h.verificado));

/* ── Línea B: mediciones (se recalculan aquí y se comparan con el resumen que escribe Python) ── */
const RESUMEN_PY = csv("docs/rendimiento/S15_resumen_medianas_PRUEBA_TECNICA_BOT.csv");
function medianas(archivo) {
  const grupos = new Map();
  for (const f of csv("docs/rendimiento/" + archivo)) {
    const k = f.pagina + "\u0000" + f.metrica;
    if (!grupos.has(k)) grupos.set(k, { pagina: f.pagina, metrica: f.metrica, unidad: f.unidad, antes: [], despues: [] });
    const g = grupos.get(k);
    if (f.antes !== "") g.antes.push(+f.antes);
    if (f.despues !== "") g.despues.push(+f.despues);
  }
  return [...grupos.values()].filter(g => g.antes.length && g.despues.length).map(g => {
    const r = Object.assign(g, { reps: g.antes.length, a: mediana(g.antes), d: mediana(g.despues) });
    // Verificación del P06: la misma cifra recalculada en Python (resumen_mediciones_s15.py)
    const py = RESUMEN_PY.find(x => x.origen === archivo && x.pagina === g.pagina && x.metrica === g.metrica);
    if (!py || +py.mediana_antes !== r.a || +py.mediana_despues !== r.d) throw new Error(`La mediana de «${g.metrica}» (${g.pagina}) no coincide con ${py ? "el resumen de Python" : "ninguna fila del resumen de Python"}`);
    return r;
  });
}
const MED_H = medianas("S15_mediciones_hallazgos_PRUEBA_TECNICA_BOT.csv");
const MED_P = medianas("S15_mediciones_antes_despues_PRUEBA_TECNICA_BOT.csv");
const REPS = [...new Set([...MED_H, ...MED_P].map(m => m.reps))];
const EQUIPO = csv("docs/rendimiento/S15_mediciones_antes_despues_PRUEBA_TECNICA_BOT.csv")[0].equipo_y_red;
const FECHA_MED = csv("docs/rendimiento/S15_mediciones_antes_despues_PRUEBA_TECNICA_BOT.csv")[0].fecha;
const UNIDAD = { "sin unidad": "", ms: " ms", px: " px", KB: " KB" };
const SINGULAR = { nodos: "nodo", enlaces: "enlace", tarjetas: "tarjeta", botones: "botón", "códigos": "código", objetivos: "objetivo" };
function val(x, u) {
  if (u === "sí/no") return x === 1 ? "sí" : "no";
  const num = Number.isInteger(x) ? ent(x) : n(x, 1);
  if (u in UNIDAD) return num + UNIDAD[u];
  return `${num} ${Math.abs(x) === 1 && SINGULAR[u] ? SINGULAR[u] : u}`;
}
function cambio(m) {
  const dif = m.d - m.a;
  if (dif === 0) return "sin cambio";
  if (m.unidad === "sí/no") return `de «${val(m.a, m.unidad)}» a «${val(m.d, m.unidad)}»`;
  const signo = dif > 0 ? "+" : "−";
  // Porcentaje con un decimal solo si hace falta (−100 %, −1,3 %) y espacio duro antes de «%», para que no se parta
  const pct = Math.abs(100 * dif / m.a).toLocaleString("es", { maximumFractionDigits: 1 });
  return `${signo}${val(Math.abs(dif), m.unidad)}` + (m.a !== 0 ? ` (${signo}${pct} %)` : "");
}
const filasHallazgos = MED_H.map(m => {
  const partes = m.metrica.split(" · ");
  return [partes[0], partes.slice(1, -1).join(" · "), partes[partes.length - 1], val(m.a, m.unidad), val(m.d, m.unidad), cambio(m)];
});
const PAGINAS_B = [...new Set(MED_P.map(m => m.pagina))];
const medP = (pagina, metrica) => MED_P.find(m => m.pagina === pagina && m.metrica === metrica);
const ANCHOS_B = [...new Set(MED_P.map(m => m.metrica.split(" · ").pop()))];
const peor = (pagina, nombre) => ["a", "d"].map(k => Math.max(...ANCHOS_B.map(w => medP(pagina, `${nombre} · ${w}`)[k])));
const ad = ([a, d], u = "") => `${val(a, u)} → ${val(d, u)}`;
const filasPaginas = PAGINAS_B.map(pg => [nombrePagina(pg), ...ANCHOS_B.map(w => { const m = medP(pg, `LCP · ${w}`); return ad([m.a, m.d]); }),
  ad(peor(pg, "CLS")), ad(peor(pg, "Nodos con violaciones de axe")), ad(peor(pg, "Desborde horizontal")), ad(peor(pg, "Objetivos menores de 24 px"))]);
const LCP = MED_P.filter(m => m.metrica.startsWith("LCP · "));
const LCP_MAX_D = Math.max(...LCP.map(m => m.d)), LCP_MAX_A = Math.max(...LCP.map(m => m.a));
const subidas = LCP.filter(m => m.a > 0 && (m.d - m.a) / m.a > 0.1);
const todasCero = nombre => MED_P.filter(m => m.metrica.startsWith(nombre + " · ")).every(m => m.a === 0 && m.d === 0);
// El código que recalcula las medianas (P06): se copia del script, no a mano
const PY = leerTxt("tools/evaluacion/resumen_mediciones_s15.py");
const CODIGO_PY = PY.slice(PY.indexOf("def resumir("), PY.indexOf("def fmt("));

// Semana 14, como antecedente: las mismas medidas de laboratorio en las páginas de entonces
const S14 = csv("docs/rendimiento/S14_mediciones_antes_despues_PRUEBA_TECNICA_BOT.csv").map(f => Object.assign(f, { perfil: f.perfil || "local", cls: +f.cls, lcp: +f.lcp_ms, o24: +f.obj_menor24, ancho: +f.ancho }));
const S14_ULTIMA = ["final", "despues"].find(v => S14.some(f => f.version === v));
const filasS14 = [];
for (const v of ["antes", S14_ULTIMA]) for (const ancho of [1366, 390]) {
  const d = S14.filter(f => f.version === v && f.perfil === "local" && f.ancho === ancho); if (!d.length) continue;
  filasS14.push([v, `${ancho} px`, ent(d.length), n(mediana(d.map(f => f.cls))), `${ent(d.filter(f => f.cls <= 0.10).length)} de ${ent(d.length)}`, `${ent(Math.round(Math.max(...d.map(f => f.lcp))))} ms`, ent(Math.max(...d.map(f => f.o24)))]);
}

/* ── Línea C: módulo «Cómo funciona», con su propio modelo de vista ── */
const TAREAS_HTA = leerTxt("docs/prototipos/S15_como_funciona/tareas.md").split("\n").filter(l => /^\| \d \|/.test(l)).map(celdas);
const CUENTA = COMO.cuenta(leer("data_real/01_universo_tickers.json"), leer("data_real/05_clasificadores_binarios.json"),
  leer("data_real/06_regresores_precio_30d.json"), Object.assign({ disponible: true }, META), "real");
const PASOS = COMO.pasos("real", CUENTA).map((s, i) => [`${i + 1}. ${t("como.paso_" + s.id)}`, t(s.clave, s.params), t("como.donde_" + s.donde)]);
const DONDE = COMO.donde(META.metodologia && META.metodologia.versiones).map(r => [t("como.tarea_" + r.tarea), t("como.donde_" + r.lugar),
  r.con.map(c => (c.clave ? t(c.clave) : c.nombre + (c.python ? " " + (c.version || "—") : ""))).join(", ")]);

/* ── Temas del curso: la tabla resumen del mapa de temas ── */
const MAPA = leerTxt("docs/curso/S15_temas_T03_T14.md");
const TEMAS = MAPA.slice(MAPA.indexOf("## Resumen")).split("\n").filter(l => /^\| T\d/.test(l)).map(l => celdas(l).map(sinMd));

/* ── Despliegue: workflows y pruebas ── */
const DIAS = { "1-5": "de lunes a viernes", 0: "los domingos", "*": "todos los días" };
function cronTexto(c) {
  const [m, h, , , dia] = c.split(" ");
  const utc = new Date(Date.UTC(2026, 11, 7, +h, +m));
  const hora = (z) => utc.toLocaleTimeString("es-PE", { timeZone: z, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  return `${DIAS[dia] || dia}, ${hora("UTC")} UTC (${hora("America/Lima")} en Lima)`;
}
function workflow(archivo) {
  const y = leerTxt(".github/workflows/" + archivo);
  // Permisos del workflow y, si un trabajo los amplía, los de ese trabajo
  const permisos = bloque => (bloque || "").trim().split(/\n\s*/).filter(Boolean).join(", ");
  const trabajos = y.slice(y.indexOf("\njobs:")).split(/\n  (?=[\w-]+:\n)/).slice(1).map(b => ({
    id: b.match(/^[\w-]+/)[0], minutos: +(b.match(/timeout-minutes: (\d+)/) || [])[1],
    permisos: permisos((b.match(/\n {4}permissions:\n((?: {6}.+\n)+)/) || [])[1]) }));
  const eventos = ["pull_request", "push", "schedule", "workflow_dispatch"].filter(e => new RegExp(`^  ${e}:`, "m").test(y));
  return { nombre: y.match(/^name: (.+)$/m)[1], eventos, crons: [...y.matchAll(/cron: "([^"]+)"/g)].map(x => cronTexto(x[1])),
    modos: ((y.match(/options: \[([^\]]+)\]/) || [])[1] || "").split(",").map(s => s.trim()).filter(Boolean),
    permisos: permisos((y.match(/^permissions:\n((?: {2}.+\n)+)/m) || [])[1]) + trabajos.filter(j => j.permisos).map(j => ` (${j.id}: ${j.permisos})`).join(""), trabajos };
}
const WF = ["qa.yml", "actualizar-datos.yml"].map(a => Object.assign(workflow(a), { archivo: a }));
const EVENTO = { pull_request: "cada PR", push: "cada push a main", schedule: "programado", workflow_dispatch: "a mano" };
const salidaPruebas = execFileSync(process.execPath, ["--test", "tests/unit/*.test.mjs"], { cwd: RAIZ, encoding: "utf8", maxBuffer: 64 << 20 });
const UNIT = +salidaPruebas.match(/ℹ tests (\d+)/)[1], UNIT_OK = +salidaPruebas.match(/ℹ pass (\d+)/)[1];
const contarPy = dir => fs.readdirSync(path.join(RAIZ, dir)).filter(f => f.endsWith(".py"))
  .reduce((s, f) => s + (leerTxt(path.join(dir, f)).match(/^\s*def test_/gm) || []).length, 0);
const PY_TESTS = contarPy("tests/datos") + contarPy("pipeline/tests");
const SPECS = ["tests/e2e", "tests/a11y"].flatMap(d => fs.readdirSync(path.join(RAIZ, d)).filter(f => f.endsWith(".spec.mjs")));
// Solo los encabezados de entrada (### AAAA-MM-DD …): el texto de un prompt puede traer sus propios «###»
const PROMPTS = (leerTxt("PROMPTS_USADOS.md").split("## Prompts en orden cronológico")[1].match(/^### \d{4}-\d{2}-\d{2}/gm) || []).length;

// Auditoría del sitio publicado y medición final de todas las páginas (T-137); si aún no existen, la sección se omite
const ARCH_AUD = "docs/web/S15_auditoria_sitio_publicado_PRUEBA_TECNICA_BOT.csv", ARCH_RUTAS = "docs/web/S15_rutas_sitio_publicado_PRUEBA_TECNICA_BOT.csv";
const AUD = existe(ARCH_AUD) ? csv(ARCH_AUD) : [], AUD_RUTAS = existe(ARCH_RUTAS) ? csv(ARCH_RUTAS) : [];
// Videos de exposición (T-138): duración leída de la página pública de cada video; si aún no existe, se omite
const ARCH_VIDEOS = "docs/entrega/S15_videos_youtube.csv";
const VIDEOS = existe(ARCH_VIDEOS) ? csv(ARCH_VIDEOS) : [], VIDEOS_SEG = VIDEOS.reduce((a, v) => a + Number(v.segundos), 0);
const AUD_META = existe(ARCH_AUD.replace(/\.csv$/, ".json")) ? leer(ARCH_AUD.replace(/\.csv$/, ".json")).meta : {};
const audCon = c => AUD.filter(f => Number(f[c]) > 0).length;
// Nombres legibles de los casos de ruta de auditar_publicado.mjs (los identificadores van sin tildes)
const NOMBRE_CASO = { recurso: "cambio de activo", filtro: "filtro", atras: "Atrás", adelante: "Adelante", recarga: "recarga",
  enlace_compartido: "enlace compartido", recurso_inexistente: "activo inexistente", ruta_desconocida: "ruta desconocida",
  modo_real: "«?modo=real»", service_worker: "service worker", version_publicada: "versión publicada" };
const AUD_FILAS = [["Estado HTTP distinto del esperado (200; 404 en la ruta inexistente)", AUD.filter(f => f.estado_http !== f.estado_esperado).length],
  ["Errores de JavaScript", audCon("errores_js")], ["Errores en la consola", audCon("errores_consola")],
  ["Recursos propios o de la CDN fallidos", AUD.filter(f => Number(f.recursos_propios) + Number(f.recursos_externos) > 0).length],
  ["Violaciones de axe (WCAG 2.2 A y AA)", audCon("axe_reglas")], ["Desborde horizontal", audCon("desborde")],
  ["lang o dir distintos del idioma pedido", AUD.filter(f => f.dir_ok !== "true").length],
  ["Sin título, sin «Saltar al contenido» primero o con más o menos de un h1", AUD.filter(f => !f.titulo || f.saltar !== "true" || f.h1 !== "1").length]];
const FINAL = csv("docs/rendimiento/S15_mediciones_repeticiones_PRUEBA_TECNICA_BOT.csv").filter(f => f.version === "final" && (f.perfil || "local") === "local");
const FINAL_MED = [...new Set(FINAL.map(f => f.pagina + "|" + f.ancho))].map(k => { const [pag, ancho] = k.split("|"), g = FINAL.filter(f => f.pagina === pag && f.ancho === ancho);
  return { pag, ancho, lcp: mediana(g.map(f => +f.lcp_ms)), cls: mediana(g.map(f => +f.cls)), axe: Math.max(...g.map(f => +f.axe_nodos || 0)),
    obj: Math.max(...g.map(f => +f.obj_menor24 || 0)), des: Math.max(...g.map(f => Math.max(+f.desborde || 0, +f.desborde_360 || 0, +f.desborde_768 || 0))),
    err: Math.max(...g.map(f => (+f.errores_js || 0) + (+f.recursos_error || 0))) }; });
const FINAL_PEOR = FINAL_MED.slice().sort((a, b) => b.lcp - a.lcp)[0];
const nombrePag = arch => { const x = NAV.find(q => q[0] === arch); return x ? ES.nav[x[1].split(".")[1]] || ES.shell[x[1].split(".")[1]] || arch : arch; };

/* ── Documento ── */
const URL_EVAL = URL_REPO + "/blob/main/docs/evaluacion/S15_evaluacion_heuristica_WCAG.md";
const cuerpo = [
  h1("Resumen"),
  p(`Este informe cierra el proyecto Ernesto Investing AI del Equipo A. El Lab 15 pidió convertir el sistema en el proyecto final del equipo, desplegarlo con GitHub Pages y GitHub Actions y trabajarlo en tres líneas: evaluar (A), mejorar con evidencia antes y después (B) y extender con un módulo nuevo prototipado primero (C). El docente usó nuestro repositorio como línea base del curso, así que partimos de nuestra propia versión.`),
  vineta(["Sitio publicado: ", { bold: true }], enlace(URL_SITIO, URL_SITIO)),
  vineta(["Repositorio: ", { bold: true }], enlace(URL_REPO, URL_REPO), " · ", enlace("GitHub Actions", URL_ACTIONS)),
  vineta(["Commit de partida: ", { bold: true }], `${PARTIDA} (etiqueta git w15-antes). Todo lo posterior es trabajo del proyecto final, un PR por bloque, fusionado solo con QA en verde.`),
  vineta(["Línea A, evaluar: ", { bold: true }], `${ent(HALL.length)} hallazgos con las heurísticas de Nielsen y WCAG 2.2 AA, sobre ${ent(BARRIDO.length)} combinaciones de página, modo, idioma y ancho. Severidades: ${lista(SEVERIDADES.map(s => `${ent(porSev(s))} de ${s}`))}.`),
  vineta(["Línea B, mejorar: ", { bold: true }], `${ent(HALL.length)} correcciones, ${ent(VERIFICADOS.length)} verificadas con pruebas y capturas${PENDIENTES.length ? ` y ${ent(PENDIENTES.length)} que solo pueden confirmar personas` : ""}; la métrica de cada hallazgo y el rendimiento de ${ent(PAGINAS_B.length)} páginas medidos con ${lista(REPS.map(ent))} repeticiones y la mediana.`),
  vineta(["Línea C, extender: ", { bold: true }], "módulo «Cómo funciona», con análisis de tareas y prototipo antes del código. Muestra el recorrido de los datos, su frescura, qué corre en Python y qué en el navegador, los cortes mensuales y la última ejecución de cada workflow."),
  vineta(["Calidad: ", { bold: true }], `${ent(UNIT_OK)} de ${ent(UNIT)} pruebas unitarias en verde al generar este informe, ${ent(PY_TESTS)} pruebas de Python y ${ent(SPECS.length)} archivos de pruebas de navegador con axe.`),
  vineta(["Uso de IA: ", { bold: true }], "declarado en la sección 9; el video lo graban y narran los integrantes, operando la web en vivo."),

  h1("1. Arquitectura"),
  p(`Es un sitio estático: HTML, CSS y JavaScript sin compilación ni frameworks, con Apache ECharts para los gráficos. No hay un servidor propio. Python calcula en GitHub Actions, GitHub Pages publica los archivos tal cual y el navegador lee los JSON y dibuja. Tiene ${ent(NAV.length)} páginas y la 404, en ${ent(IDIOMAS.length)} idiomas, con un núcleo común (js/common.js, css/styles.css) y un archivo JavaScript por módulo.`),
  p("Los diagramas UML de la Semana 14 (componentes, casos de uso, secuencias y actividades) están en docs/uml/ y el modelo conceptual en docs/modelo-conceptual/."),
  h2("1.1 El recorrido de los datos"),
  p(`Así lo explica el propio sitio, en el módulo «Cómo funciona», con los datos reales publicados: ${lista(PASOS.map(([paso, , donde]) => `${paso.replace(/^\d+\. /, "").toLowerCase()} (${donde})`))}.`),
  ...figura("docs/informe/figuras/S15_flujo_real_1366.png", 600, "El recorrido de los datos en «Cómo funciona», con los datos reales publicados (captura del sitio a 1366 px)."),
  h2("1.2 Contrato de datos"),
  p(`Los dos modos usan el mismo esquema: ${ent(ARCHIVOS_DATOS.length)} archivos JSON numerados (01 a ${ARCHIVOS_DATOS.length.toString().padStart(2, "0")}) descritos en docs/CONTRATO_DATOS.md. DataLab lee data/, el escenario sintético del curso, que no se modifica. Reales · Yahoo lee data_real/, que escribe solo el bot. La última publicación usa la versión ${META.version_contrato} del contrato, con fecha de corte del ${fechaLarga(META.fecha_corte)}, y guarda los cortes para comparar los modelos en el tiempo: ${ent(CORTES.lista.length)}, el último del ${fechaLarga(CORTES.ultimo)}.`),
  h2("1.3 Qué se ejecuta dónde"),
  ...tabla("Qué se ejecuta dónde (versiones de Python de data_real/meta.json)", ["Tarea", "Dónde", "Con qué"], DONDE, [3, 2.2, 4]),
  h2("1.4 GitHub Actions y GitHub Pages"),
  ...tabla("Workflows del repositorio", ["Workflow", "Cuándo corre", "Permisos", "Trabajos (límite)"], WF.map(w => [
    `${w.nombre} (${w.archivo})`,
    lista(w.eventos.map(e => (e === "schedule" ? lista(w.crons) : EVENTO[e]))) + (w.modos.length ? `; modos: ${lista(w.modos)}` : ""),
    w.permisos,
    lista(w.trabajos.map(j => `${j.id} (${ent(j.minutos)} min)`))]), [2.4, 3.6, 1.8, 2.4]),
  p("Pages publica la rama main desde la raíz. El workflow de datos escribe solo en data_real/, con permiso de escritura en su trabajo y no en el resto, y después pide reconstruir Pages. QA corre en cada PR y en main; ningún PR se fusionó con QA en rojo."),

  h1("2. Cambios propios"),
  p("El historial completo está en git: cada bloque de trabajo es una rama y un PR. Las etiquetas marcan los commits de partida que pidió cada guía."),
  ...tabla("Etapas del proyecto (PR fusionados según git)", ["Etapa", "Commits", "PR", "Qué se hizo"], ETAPAS, [2, 2.6, 1.4, 4.4]),
  p(["Relación con la línea base del curso: ", { bold: true }], "el repositorio w14-investing-ai-linea-base del docente es una copia de nuestro PR #61. De esa copia adoptamos el nombre «Modo DataLab» para el modo de datos sintéticos (antes «Modo profesor»), en todos los idiomas."),

  h1("3. Evaluación (línea A)"),
  p(`Método: las 10 heurísticas de Nielsen y WCAG 2.2 AA, en tres pasadas. Primero, un barrido automático con axe-core y comprobaciones propias (lang y dir, reflujo a 320 px, espaciado de texto, objetivos de 24 px, foco visible y no tapado) sobre ${ent(distintos("pagina").length)} páginas × ${ent(distintos("modo").length)} modos × ${ent(distintos("idioma").length)} idiomas × ${ent(distintos("ancho").length)} anchos (${ent(BARRIDO.length)} combinaciones). Segundo, una inspección heurística recorriendo las tareas principales con teclado. Tercero, cada hallazgo se reprodujo desde un perfil limpio y se fotografió; lo que no se pudo reproducir no entró. La severidad usa la escala de Nielsen (0 a 4).`),
  p(["Declaración: ", { bold: true }], "la evaluación la hizo Claude Code, asistida por IA, no un grupo de evaluadores ni personas usuarias. Los hallazgos que dependen de la comprensión de las personas se marcan aparte."),
  ...tabla("Hallazgos, de mayor a menor severidad", ["ID", "Módulo", "Heurística o criterio", "Sev.", "Problema"],
    HALL.map(h => [h.id, h.modulo, h.heuristica_o_criterio, h.severidad_0_4, h.descripcion]), [0.8, 1.6, 2.2, 0.6, 5.6]),
  ...figuras([["docs/evaluacion/capturas/H-02_antes.png", 300, "Antes"], ["docs/evaluacion/capturas/H-02_despues.png", 300, "Después"]], "H-02: la franja «¿Primera vez aquí?» tapaba el control enfocado (WCAG 2.4.11)."),
  ...figuras([["docs/evaluacion/capturas/H-06_antes.png", 300, "Antes"], ["docs/evaluacion/capturas/H-06_despues.png", 300, "Después: filtro ▼ BAJA"]], "H-06: Recomendaciones sin filtro por señal."),
  ...figuras([["docs/evaluacion/capturas/H-08_antes.png", 300, "Antes"], ["docs/evaluacion/capturas/H-08_despues.png", 300, "Después"]], "H-08: con la barra lateral abierta, la tabla del universo ya no se desborda a 1366 px."),
  p("El informe completo (método, barrido, hallazgos por heurística, lo que requiere personas y lo no verificable) está en ", enlace("docs/evaluacion/S15_evaluacion_heuristica_WCAG.md", URL_EVAL), ", y los hallazgos en el CSV de la plantilla del docente."),

  h1("4. Correcciones y mediciones antes y después (línea B)"),
  p(`Se corrigieron los ${ent(HALL.length)} hallazgos. Cada corrección tiene una prueba E2E o unitaria, su captura «después» y la columna «verificado» del CSV. «Antes» es el commit e614035 (evaluación), servido desde otra carpeta; «después», la rama de las correcciones. Se midió con ${lista(REPS.map(ent))} repeticiones y la mediana, en el mismo equipo y la misma red (${EQUIPO}), el ${fechaLarga(FECHA_MED)}. Son mediciones de laboratorio, rotuladas PRUEBA_TECNICA_BOT: no son datos de campo ni de personas.`),
  ...tabla("Métrica propia de cada hallazgo (mediana)", ["Hallazgo", "Qué se midió", "Ancho", "Antes", "Después", "Cambio"], filasHallazgos, [0.9, 4.6, 0.9, 1.1, 1.1, 1.6]),
  ...tabla("Rendimiento y accesibilidad de las páginas afectadas (mediana; CLS, axe, desborde y objetivos: el peor ancho)", ["Página", ...ANCHOS_B.map(w => `LCP ${w} (ms)`), "CLS", "Nodos axe", "Desborde (px)", "Obj. < 24 px"], filasPaginas, [2.2, 1.6, 1.6, 1, 1, 1, 1]),
  h2("4.1 Resultados"),
  p(`${todasCero("CLS") ? `El CLS es 0 en las ${ent(PAGINAS_B.length)} páginas, antes y después: la estabilidad lograda en la Semana 14 se mantuvo.` : "El CLS cambia en alguna página (ver la tabla)."} ${todasCero("Nodos con violaciones de axe") && todasCero("Desborde horizontal") && todasCero("Objetivos menores de 24 px") ? "La herramienta axe no marca violaciones y no hay desborde horizontal ni objetivos menores de 24 px, antes ni después." : ""} El LCP más alto pasa de ${ent(LCP_MAX_A)} a ${ent(LCP_MAX_D)} ms, por debajo de los 2,5 s que Core Web Vitals considera «bueno».`),
  ...(subidas.length ? [p(`El LCP sube más de un 10 % en ${lista(subidas.map(m => `${nombrePagina(m.pagina)} a ${m.metrica.split(" · ").pop()} (${ent(m.a)} → ${ent(m.d)} ms)`))}. ${subidas.some(m => m.pagina === "activo.html") ? "En Detalle de activo no es más lento: el elemento más grande ahora es la nota de volatilidad de H-05, que aparece con el resto del contenido al terminar la carga inicial (antes lo era el subtítulo, que se pintaba antes). El tiempo hasta que la página muestra su contenido, la métrica de H-05, baja ligeramente." : ""}`)] : []),
  ...figura("docs/informe/figuras/S15_lcp_antes_despues.png", 600, "LCP mediano por página y ancho, antes y después (si los dos puntos coinciden, solo se ve el de después). Generado con tools/informe/figuras_s15.py."),
  h2("4.2 Cómo recalcular las medianas (P06)"),
  p("tools/evaluacion/resumen_mediciones_s15.py lee los CSV en el formato de la plantilla del docente, agrupa por página y métrica, y calcula la mediana antes y después, la diferencia y el porcentaje. Este generador recalcula las mismas medianas en JavaScript y se detiene si alguna no coincide con la de Python. Esta es la función:"),
  ...codigo(CODIGO_PY),
  h2("4.3 Antecedente: la Semana 14"),
  p("La Semana 14 llevó el CLS de todas las páginas a 0 con el mismo método. Se resume aquí porque es la base sobre la que se midió la Semana 15:"),
  ...tabla("Semana 14: mediciones de laboratorio, perfil local", ["Versión", "Ancho", "Páginas", "CLS mediano", "CLS ≤ 0,10", "LCP máximo", "Obj. < 24 px (máx.)"], filasS14, [1.2, 1, 1, 1.2, 1.3, 1.3, 1.5]),

  h1("5. Módulo nuevo: «Cómo funciona» (línea C)"),
  p("El docente pide que el equipo sepa explicar su arquitectura. El sitio no lo respondía en un solo lugar: de dónde salen las cifras, qué tan recientes son y dónde comprobarlo. El módulo nuevo lo hace visible y sirve también de guion para la demo."),
  h2("5.1 Análisis de tareas"),
  p("Análisis jerárquico de tareas (HTA) para tres tipos de usuario: el estudiante que usa el sitio, el docente que evalúa y el integrante que expone. Las tareas salen de la guía y de la rúbrica; no se observó a personas, y se declara."),
  ...tabla("Tareas del módulo (docs/prototipos/S15_como_funciona/tareas.md)", ["N.º", "Tarea", "Lo que la pantalla ofrece"], TAREAS_HTA.map(c => [c[0], c[1], sinMd(c[3])]), [0.6, 2.4, 7]),
  h2("5.2 Prototipo antes del código"),
  p("El prototipo es un HTML estático con la hoja de estilos del sitio y cuatro estados: con datos, cargando, sin datos reales ni cortes, y error. Usa huecos en lugar de cifras. Lo generó Claude Code, no Figma Make, por decisión del equipo, y se revisó contra la lista de aceptación del prompt P03 (estados, contraste, foco, objetivos de 24 px, el color nunca solo) antes de programar."),
  ...figura("docs/informe/figuras/S15_prototipo_como_funciona_1366.png", 560, "Prototipo del módulo, estado «con datos» (los huecos ‹…› los llena el módulo con los JSON)."),
  h2("5.3 El módulo programado"),
  p("Se siguió la receta de la guía: página copiada del patrón de clasificacion.html, lógica en js/como-funciona.js con un modelo de vista puro separado del pintado, alta en la navegación del núcleo y en el service worker, y textos en es-PE y en-US, traducidos después a los demás idiomas. Las cifras se leen de los JSON. El estado de la última ejecución de cada workflow viene de la API pública de GitHub, una vez por visita; si no responde, la página sigue completa y ofrece un enlace a Actions."),
  ...figuras([["docs/informe/figuras/S15_como_funciona_real_1366.png", 430, "Escritorio, 1366 px"], ["docs/informe/figuras/S15_como_funciona_real_390.png", 150, "Celular, 390 px"]], "«Cómo funciona» con los datos reales publicados."),
  vineta(["Pruebas: ", { bold: true }], "tests/unit/como-funciona.test.mjs (modelo de vista, registro y contraste, sin cifras fijas) y tests/e2e/como-funciona.spec.mjs (los dos modos, el cambio de modo, un corte que abre Clasificación, en-US, ar-EG y la API de GitHub simulada: correcta, en curso, fallida y sin responder). axe la revisa como al resto de páginas."),
  vineta(["Lo que cambió al programarlo: ", { bold: true }], "la última ejecución pasó de «nombre: estado» a una lista de definiciones, porque cada idioma puntúa distinto; y la consulta a GitHub se hace una vez por visita, porque la API sin token tiene un límite por hora."),

  h1("6. Temas del curso T03–T14"),
  p("Qué se ve de cada tema en el sitio y con qué se comprueba. El detalle, con enlaces a la vista exacta, al código y a las pruebas, está en docs/curso/S15_temas_T03_T14.md. T08 no figura en la tabla de la guía."),
  ...tabla("Temas del curso en el proyecto", ["Tema", "Qué pide la guía", "Dónde se ve", "Evidencia principal"], TEMAS, [2.2, 2.4, 2.4, 3]),

  h1("7. Despliegue y calidad"),
  vineta(["GitHub Pages: ", { bold: true }], "publica main desde la raíz, sin compilar. La app es instalable (PWA) y abre sin conexión con la fecha de corte de sus datos."),
  vineta(["Actualizar datos reales: ", { bold: true }], `${lista(WF[1].crons)}; reutiliza los cortes publicados y entrena solo el que falta.`),
  vineta(["QA: ", { bold: true }], `${lista(WF[0].trabajos.map(j => j.id))}. Pruebas unitarias del sitio, de datos y del pipeline; validador del contrato en los dos modos; Gitleaks; Playwright con axe en ambos temas, modos y anchos.`),
  vineta(["Pruebas al generar este informe: ", { bold: true }], `${ent(UNIT_OK)} de ${ent(UNIT)} unitarias de JavaScript en verde (también validan los ${ent(IDIOMAS.length)} diccionarios), ${ent(PY_TESTS)} de Python y ${ent(SPECS.length)} archivos de pruebas de navegador.`),
  vineta(["Reglas que se cumplen en el código: ", { bold: true }], "data/ no se modifica; data_real/ solo lo escribe el bot; ninguna cifra escrita a mano; clasificación solo SUBE ▲ o BAJA ▼, con palabra y símbolo; sin secretos; licencia CC BY 4.0 y atribución; aviso educativo visible; comentarios en español."),

  ...(AUD.length ? [
    h2("7.1 Auditoría del sitio publicado"),
    p(`La CI prueba el sitio servido en local. Antes de la entrega se recorrió la URL pública (${URL_SITIO}) con tools/evaluacion/auditar_publicado.mjs, con su red, su service worker y la hora real: ${ent(new Set(AUD.map(f => f.pagina)).size - 1)} páginas y una ruta inexistente × ${ent(new Set(AUD.map(f => f.modo)).size)} modos × ${ent(new Set(AUD.map(f => f.idioma)).size)} idiomas × ${ent(new Set(AUD.map(f => f.ancho)).size)} anchos (${ent(AUD.length)} combinaciones), cada una en un perfil limpio${AUD_META.inicio ? `, el ${fechaLarga(AUD_META.inicio.slice(0, 10))}` : ""}.`),
    ...tabla("Auditoría del sitio publicado: combinaciones con problema", ["Comprobación", "Combinaciones"], AUD_FILAS.map(([q, k]) => [q, k ? `${ent(k)} de ${ent(AUD.length)}` : "Ninguna"]), [7, 2.4]),
    p(`${AUD_RUTAS.length ? `Además, ${AUD_RUTAS.filter(r => r.resultado === "ok").length === AUD_RUTAS.length ? `los ${ent(AUD_RUTAS.length)} casos de ruta se cumplen en el Dashboard publicado` : `${ent(AUD_RUTAS.filter(r => r.resultado === "ok").length)} de ${ent(AUD_RUTAS.length)} casos de ruta se cumplen en el Dashboard publicado`}: ${lista(AUD_RUTAS.map(r => NOMBRE_CASO[r.caso] || r.caso.replace(/_/g, " ")))}. ` : ""}La auditoría encontró un detalle que la CI no veía: en una ruta inexistente profunda (/repo/a/b.html), el navegador pedía los estilos y los scripts desde la carpeta inexistente antes de que la página fijara su base; se corrigió en 404.html y una prueba unitaria lo vigila.`),
  ] : []),
  ...(FINAL_MED.length ? [
    h2("7.2 Medición final de todas las páginas"),
    p(`Con el mismo método de la sección 4 (${ent(new Set(FINAL.map(f => f.repeticion)).size)} repeticiones y la mediana, sitio servido en local), sobre las ${ent(new Set(FINAL_MED.map(m => m.pag)).size)} páginas a ${lista([...new Set(FINAL_MED.map(m => m.ancho))].map(a => a + " px"))}: ${FINAL_MED.every(m => m.cls === 0) ? "CLS 0 en todas" : `CLS máximo ${n(Math.max(...FINAL_MED.map(m => m.cls)), 3)}`}; LCP ${FINAL_MED.every(m => m.lcp <= 2500) ? "por debajo de 2,5 s en todas" : "por encima de 2,5 s en alguna"}, el más alto en ${nombrePag(FINAL_PEOR.pag)} a ${FINAL_PEOR.ancho} px (${ent(FINAL_PEOR.lcp)} ms); ${FINAL_MED.every(m => !m.axe && !m.obj && !m.des && !m.err) ? "sin violaciones de axe, objetivos menores de 24 px, desborde ni errores." : "ver la tabla del README de rendimiento para las páginas con observaciones."} La tabla por página está en docs/rendimiento/README.md (sección «Medición final»).`),
  ] : []),
  h1("8. Limitaciones"),
  vineta("No hubo pruebas con personas. La evaluación es experta y asistida por IA; el modelo mental de Norman figura «sin evidencia» y H-12 (si «DataLab» se entiende) queda por confirmar."),
  vineta("Las mediciones son de laboratorio, en un solo equipo y una sola red local, con Microsoft Edge. No se midió INP ni datos de campo, ni se probó en Safari o Firefox, ni con lectores de pantalla reales."),
  vineta("Las traducciones (todos los idiomas salvo es-PE) las generó la IA y no las revisaron hablantes nativos; qu-PE es un borrador."),
  vineta("Los datos reales vienen de Yahoo Finance vía yfinance, con fines educativos: pueden tener retrasos o errores. Los modelos predicen poco y el sitio lo muestra. No es asesoría de inversión y el trading es simulado."),
  vineta("El estado de los workflows en «Cómo funciona» depende de la API pública de GitHub, que limita las consultas por hora."),

  h1("9. Declaración de uso de IA y créditos"),
  p("Claude Code (Claude Opus 5.5) desarrolló el sitio y la documentación bajo la coordinación del equipo, que aprobó los planes, decidió y revisó cada PR. En la Semana 15 la IA hizo:"),
  vineta("la evaluación heurística y WCAG, y las correcciones con sus mediciones;"),
  vineta("el análisis de tareas, el prototipo (sin Figma Make) y el módulo «Cómo funciona»;"),
  vineta("el README, el mapa de temas y este informe, generado desde el repositorio con tools/informe/generar_informe_s15.cjs;"),
  vineta("la auditoría del sitio publicado y la medición final de todas las páginas (sección 7)."),
  p(`La PPT, el guion y los videos de exposición los preparó el equipo${VIDEOS.length ? ` (${ent(VIDEOS.length)} videos en YouTube, ${ent(Math.floor(VIDEOS_SEG / 60))} min ${ent(VIDEOS_SEG % 60)} s en total)` : ""}; Claude Code solo los incorporó al repositorio. Según el guion, cada integrante grabó su propia voz, y las imágenes del sitio, del código y de GitHub se montaron en la edición. Los enlaces y la autoevaluación del video están en docs/entrega/README.md. Los prompts literales (${ent(PROMPTS)} entradas) están en PROMPTS_USADOS.md y la declaración completa en docs/ia/DECLARACION_USO_IA.md.`),
  p(["Créditos: ", { bold: true }], "material base y datos sintéticos del docente (CC BY 4.0); datos reales de Yahoo Finance obtenidos con yfinance (proyecto no afiliado a Yahoo), con fines educativos. No es asesoría de inversión.")
];

const doc = new Document({ styles: estilos, numbering: numeracion, sections: [{ properties: { page: pagina }, children: [
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [run("Contenido", { size: 30, bold: true, color: GRANATE })] }),
  new TableOfContents("Contenido", { hyperlink: true, headingStyleRange: "1-2" }),
  new Paragraph({ children: [new PageBreak()] }), ...cuerpo] }] });

Packer.toBuffer(doc).then(b => {
  fs.writeFileSync(SALIDA, b);
  const { figuras: nFig, tablas: nTab } = contadores();
  console.log("informe:", SALIDA, "· figuras:", nFig, "· tablas:", nTab, "· pruebas unitarias:", `${UNIT_OK}/${UNIT}`, "· medianas verificadas contra Python:", MED_H.length + MED_P.length);
});
