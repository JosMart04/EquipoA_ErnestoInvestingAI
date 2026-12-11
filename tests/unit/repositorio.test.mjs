// README y documentación para el evaluador (T-135, rúbrica del Lab 15: «repositorio público, QA en verde, README
// propio»). El README describe el repositorio: si un enlace se rompe, si una página cambia o si un workflow cambia de
// horario o de permisos, estas pruebas fallan en lugar de dejar el README desactualizado.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { leer, ruta, PAGINAS, PAGINAS_SITIO } from "./_util.mjs";

const README = leer("README.md");
const DOCS = ["README.md", "docs/curso/S15_temas_T03_T14.md", "docs/prototipos/S15_como_funciona/README.md", "docs/entrega/README.md"];
const SITIO = "https://josmart04.github.io/EquipoA_ErnestoInvestingAI/";

/** Enlaces relativos de un Markdown (sin http, mailto ni anclas internas), resueltos desde la carpeta del archivo. */
function enlacesRelativos(archivo) {
  const md = leer(archivo).replace(/```[\s\S]*?```/g, "");
  return [...md.matchAll(/\]\(([^)\s]+)\)/g)].map(m => m[1])
    .filter(u => !/^(https?:|mailto:|#)/.test(u))
    .map(u => ({ u, destino: join(dirname(ruta(archivo)), decodeURIComponent(u.split("#")[0])) }));
}

/** Anclas que GitHub genera para los títulos de un Markdown (minúsculas, sin puntuación, espacios → guiones). */
function anclas(md) {
  return new Set(md.replace(/```[\s\S]*?```/g, "").split("\n").filter(l => /^#{1,6} /.test(l))
    .map(l => l.replace(/^#+ /, "").trim().toLowerCase().replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, "").replace(/ /g, "-")));
}

test("los enlaces relativos del README, del mapa de temas, del prototipo y de la entrega apuntan a archivos que existen", () => {
  for (const archivo of DOCS) {
    const enlaces = enlacesRelativos(archivo);
    assert.ok(enlaces.length > 0, archivo + " sin enlaces relativos");
    for (const { u, destino } of enlaces) assert.ok(existsSync(destino), `${archivo}: ${u}`);
  }
});

test("las anclas de esos enlaces (#sección) existen en el Markdown de destino", () => {
  let revisadas = 0;
  for (const archivo of DOCS) {
    const md = leer(archivo).replace(/```[\s\S]*?```/g, "");
    for (const [, u] of md.matchAll(/\]\(([^)\s]*#[^)\s]+)\)/g)) {
      if (/^(https?:|mailto:)/.test(u)) continue;
      const [rutaDestino, ancla] = u.split("#");
      const destino = rutaDestino ? relative(ruta(), join(dirname(ruta(archivo)), rutaDestino)) : archivo;
      if (!destino.endsWith(".md")) continue;
      assert.ok(anclas(leer(destino)).has(decodeURIComponent(ancla)), `${archivo}: ${u}`);
      revisadas++;
    }
  }
  assert.ok(revisadas > 0, "no se revisó ninguna ancla");
});

test("las vistas listas para presentar abren páginas del sitio (o la 404 a propósito)", () => {
  const urls = [...README.matchAll(new RegExp(`<(${SITIO.replace(/[.]/g, "\\.")}[^>]*)>`, "g"))].map(m => new URL(m[1]));
  assert.ok(urls.length >= 10, "faltan las vistas listas para presentar");
  const paginas = new Set([...PAGINAS_SITIO, "404.html"]);
  for (const u of urls) {
    const pagina = u.pathname.split("/").pop() || "index.html";
    if (pagina === "no-existe.html") { assert.ok(existsSync(ruta("404.html"))); continue; }
    assert.ok(paginas.has(pagina), u.href);
    const modo = u.searchParams.get("modo");
    if (modo) assert.ok(["real", "profesor"].includes(modo), u.href);
  }
  // Cada página del sitio tiene su enlace de Pages en algún lugar del README (módulos, vistas o Cómo funciona)
  assert.match(README, new RegExp(SITIO.replace(/[.]/g, "\\.") + "como-funciona\\.html"));
});

test("el número de páginas del README sale de la lista de páginas del sitio", () => {
  // Módulos: los 9 de la base y Recomendaciones; el resto son pantallas de apoyo
  const modulos = PAGINAS.length + 1, apoyo = PAGINAS_SITIO.length - modulos;
  assert.match(README, new RegExp(`\\*\\*${PAGINAS_SITIO.length} páginas\\*\\*`));
  assert.match(README, new RegExp(`\\*\\*${apoyo} pantallas de apoyo\\*\\*`));
  assert.match(README, new RegExp(`${PAGINAS_SITIO.length} páginas: ${modulos} módulos y ${apoyo} de apoyo`));
});

test("lo que el README dice de cada workflow (evento, permisos y límites) coincide con su YAML", () => {
  const qa = leer(".github", "workflows", "qa.yml"), datos = leer(".github", "workflows", "actualizar-datos.yml");
  // QA: eventos, permiso de solo lectura y los tres trabajos con su límite
  for (const ev of ["pull_request:", "push:", "workflow_dispatch:"]) assert.ok(qa.includes(ev), ev);
  assert.match(qa, /^permissions:\s*\n\s+contents: read/m);
  for (const [trabajo, min] of [["pruebas", 15], ["secretos", 10], ["e2e", 30]]) {
    assert.match(qa, new RegExp(`\\n  ${trabajo}:[\\s\\S]*?timeout-minutes: ${min}\\b`), trabajo);
    assert.ok(README.includes(`\`${trabajo}\` (${min} min`), `README: ${trabajo} (${min} min)`);
  }
  // Datos reales: horarios (UTC y Lima), modos, permisos del trabajo y límite
  assert.ok(datos.includes('cron: "15 22 * * 1-5"') && README.includes("lunes a viernes a las 22:15 UTC (17:15 en Lima)"));
  assert.ok(datos.includes('cron: "0 6 * * 0"') && README.includes("domingos a las 06:00 UTC (01:00 en Lima)"));
  assert.match(datos, /options: \[diario, cortes, completo\]/);
  assert.match(datos, /^permissions:\s*\n\s+contents: read/m);
  assert.match(datos, /permissions:\s*\n\s+contents: write\s*\n\s+pages: write/);
  assert.ok(README.includes("`contents: write`") && README.includes("`pages: write`"));
  assert.match(datos, /timeout-minutes: 240/);
  assert.ok(README.includes("240 min como máximo"));
  // Lima está a UTC−5 todo el año (sin horario de verano): 22:15 → 17:15 y 06:00 → 01:00
  const lima = (h, m) => new Intl.DateTimeFormat("es-PE", { timeZone: "America/Lima", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
    .format(new Date(Date.UTC(2026, 11, 7, h, m)));
  assert.equal(lima(22, 15), "17:15");
  assert.equal(lima(6, 0), "01:00");
});

test("requirements.txt de la raíz apunta a las mismas dependencias que instala GitHub Actions", () => {
  const raiz = leer("requirements.txt");
  assert.match(raiz, /^-r pipeline\/requirements\.txt$/m);
  assert.ok(existsSync(ruta("pipeline", "requirements.txt")));
  for (const wf of ["qa.yml", "actualizar-datos.yml"]) assert.match(leer(".github", "workflows", wf), /pip install -r pipeline\/requirements\.txt/, wf);
  // PyTorch para CPU, con la misma versión que fija el pipeline
  const torch = leer("pipeline", "requirements.txt").match(/^torch==(\S+)$/m)[1];
  assert.ok(raiz.includes(`torch==${torch} --index-url https://download.pytorch.org/whl/cpu`));
  assert.ok(README.includes(`torch==${torch} --index-url https://download.pytorch.org/whl/cpu`));
  assert.ok(README.includes("-r requirements.txt"));
});

test("el mapa de temas cubre cada tema de la guía del Lab 15 con sus tres preguntas", () => {
  const md = leer("docs", "curso", "S15_temas_T03_T14.md");
  for (const tema of ["T03–T04", "T05–T06", "T07", "T09", "T10–T11", "T12", "T13", "T14"]) {
    const seccion = md.split(new RegExp(`^## ${tema} · `, "m"))[1];
    assert.ok(seccion, "falta la sección " + tema);
    const cuerpo = seccion.split(/^## /m)[0];
    for (const parte of ["**Qué se ve.**", "**Dónde está en el código.**", "**Con qué se comprueba.**", "**No comprobado.**"]) {
      assert.ok(cuerpo.includes(parte), `${tema}: ${parte}`);
    }
  }
  assert.match(README, /\]\(docs\/curso\/S15_temas_T03_T14\.md\)/);
});

test("entrega: los 7 entregables de la Spec, el informe final en .docx y .pdf, y el verificador 15.2 del docente", () => {
  const md = leer("docs", "entrega", "README.md");
  // Solo la tabla de los 7 entregables: termina en el siguiente título o subtítulo (la tabla de videos también numera)
  const seccion = md.split(/^## Los 7 entregables/m)[1].split(/^#{2,3} /m)[0];
  assert.deepEqual([...seccion.matchAll(/^\| (\d) \|/gm)].map(m => +m[1]), [1, 2, 3, 4, 5, 6, 7]);
  // El informe existe en los dos formatos y no está vacío (PDF y ZIP de Word)
  for (const [ext, firma] of [["pdf", "%PDF"], ["docx", "PK"]]) {
    const f = ruta("docs", "informe", "S15_EquipoA_Informe_Final." + ext);
    assert.ok(existsSync(f), f);
    assert.equal(readFileSync(f).subarray(0, firma.length).toString("latin1"), firma, ext);
  }
  assert.match(README, /\]\(docs\/informe\/S15_EquipoA_Informe_Final\.pdf\)/);
  assert.match(README, /\]\(docs\/entrega\/README\.md\)/);
  // Las mismas expresiones regulares del verificador de entrega del docente (html/ejercicio_15_2_verificador_entrega_final.html)
  const BASE_P = "mbaernestocr-tech.github.io/w14-investing-ai-linea-base", BASE_R = "mbaernestocr-tech/w14-investing-ai-linea-base";
  const RE_P = /^https:\/\/([a-z0-9-]+)\.github\.io\/([A-Za-z0-9._-]+)\/?$/i, RE_R = /^https:\/\/github\.com\/([A-Za-z0-9-]+)\/([A-Za-z0-9._-]+?)(?:\.git)?\/?$/;
  const pages = md.match(/\*\*Sitio:\*\* <([^>]+)>/)[1], repo = md.match(/\*\*Repositorio:\*\* <([^>]+)>/)[1];
  const mp = RE_P.exec(pages), mr = RE_R.exec(repo);
  assert.ok(mp, "pages_formato");
  assert.ok(mr, "repo_formato");
  assert.ok(mp[1].toLowerCase() === mr[1].toLowerCase() && mp[2].toLowerCase() === mr[2].toLowerCase(), "coincide");
  assert.ok((mp[1] + ".github.io/" + mp[2]).toLowerCase() !== BASE_P && (mr[1] + "/" + mr[2]).toLowerCase() !== BASE_R, "no_base");
  // Las mismas URL que usa el sitio (EIA.REPO) y el README
  assert.ok(leer("js", "common.js").includes(`EIA.REPO = "${repo}"`));
  assert.ok(README.includes(`<${pages}>`) && README.includes(`<${repo}>`));
});

/** Filas de un CSV del repositorio (con BOM y comillas), como objetos por columna. */
function filasCSV(...p) {
  const [cab, ...resto] = leer(...p).replace(/^﻿/, "").trim().split(/\r?\n/);
  const partir = l => { const o = []; let a = "", q = false; for (const c of l) { if (c === '"') q = !q; else if (c === "," && !q) { o.push(a); a = ""; } else a += c; } o.push(a); return o; };
  const col = partir(cab);
  return resto.map(l => Object.fromEntries(partir(l).map((v, i) => [col[i], v])));
}

test("auditoría del sitio publicado (T-137): cubre cada página, modo, idioma y ancho, sin errores, y las rutas cumplen", () => {
  const filas = filasCSV("docs", "web", "S15_auditoria_sitio_publicado_PRUEBA_TECNICA_BOT.csv");
  // Las páginas del sitio (las de la barra lateral) y la ruta inexistente que Pages responde con la 404
  const paginas = [...PAGINAS_SITIO, "no/existe/ruta.html"];
  const esperadas = paginas.flatMap(p => ["profesor", "real"].flatMap(m => ["es-PE", "en-US", "ar-EG"].flatMap(i => [1366, 390].map(a => [p, m, i, a].join("|")))));
  assert.deepEqual(filas.map(f => [f.pagina, f.modo, f.idioma, f.ancho].join("|")).sort(), esperadas.sort());
  for (const f of filas) {
    const id = `${f.pagina} ${f.modo} ${f.idioma} ${f.ancho}`;
    assert.equal(f.estado_http, f.estado_esperado, id + ": HTTP");
    for (const c of ["errores_js", "errores_consola", "recursos_propios", "recursos_externos", "axe_reglas", "desborde"]) assert.equal(f[c], "0", `${id}: ${c}`);
    assert.equal(f.dir_ok, "true", id + ": lang/dir");
    assert.equal(f.h1, "1", id + ": h1");
    assert.equal(f.saltar, "true", id + ": saltar al contenido");
    assert.ok(f.titulo, id + ": título");
  }
  const rutas = filasCSV("docs", "web", "S15_rutas_sitio_publicado_PRUEBA_TECNICA_BOT.csv");
  assert.ok(rutas.length >= 10);
  for (const r of rutas) assert.equal(r.resultado, "ok", r.caso + ": " + r.detalle);
  // El resumen nombra la URL pública, que sale de la del repositorio (EIA.REPO)
  assert.ok(leer("docs", "web", "S15_auditoria_sitio_publicado.md").includes(`**${SITIO}**`));
  assert.match(leer("docs", "entrega", "README.md"), /\]\(\.\.\/web\/S15_auditoria_sitio_publicado\.md\)/);
});

test("medición final (T-137): la tabla del README de rendimiento sale de las repeticiones medidas", () => {
  const md = leer("docs", "rendimiento", "README.md").split(/^### Medición final/m)[1];
  assert.ok(md, "falta la sección «Medición final»");
  const filas = filasCSV("docs", "rendimiento", "S15_mediciones_repeticiones_PRUEBA_TECNICA_BOT.csv").filter(f => f.version === "final");
  const mediana = a => { const o = a.slice().sort((x, y) => x - y), m = o.length >> 1; return o.length % 2 ? o[m] : (o[m - 1] + o[m]) / 2; };
  const numero = s => Number(s.trim().replace(",", "."));
  const tabla = md.split(/\r?\n/).filter(l => /^\| [a-z-]+\.html \|/.test(l)).map(l => l.split("|").slice(1, -1).map(c => c.trim()));
  // Una fila por página medida, en el orden de la barra lateral
  assert.deepEqual(tabla.map(c => c[0]), [...new Set(filas.map(f => f.pagina))]);
  for (const [pagina, lcp1366, lcp390, cls1366, cls390] of tabla) {
    const g = a => filas.filter(f => f.pagina === pagina && f.ancho === String(a));
    assert.equal(g(1366).length, 3, pagina);
    assert.equal(numero(lcp1366), mediana(g(1366).map(f => Number(f.lcp_ms))), pagina + " LCP 1366");
    assert.equal(numero(lcp390), mediana(g(390).map(f => Number(f.lcp_ms))), pagina + " LCP 390");
    assert.ok(Math.abs(numero(cls1366) - mediana(g(1366).map(f => Number(f.cls)))) < 5e-4, pagina + " CLS 1366");
    assert.ok(Math.abs(numero(cls390) - mediana(g(390).map(f => Number(f.cls)))) < 5e-4, pagina + " CLS 390");
  }
});

test("entrega (T-138): videos de YouTube con el formato del verificador, duraciones leídas del CSV y la PPT en .pptx y .pdf", () => {
  const md = leer("docs", "entrega", "README.md");
  const videos = filasCSV("docs", "entrega", "S15_videos_youtube.csv");
  // La misma expresión regular del verificador de entrega del docente (html/ejercicio_15_2_verificador_entrega_final.html)
  const RE_Y = /^https:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)[\w-]{11}/;
  const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  assert.ok(videos.length >= 1 && videos.length <= 3, "uno a tres videos");
  for (const v of videos) {
    assert.match(v.url, RE_Y, "videos_url: " + v.url);
    assert.equal(v.visibilidad, "público", v.url);
    assert.equal(v.duracion, mmss(Number(v.segundos)), v.url);
    // La tabla de la entrega muestra la duración del CSV junto a cada video, y el README principal lo enlaza
    assert.ok(md.includes(`| ${v.duracion} | <${v.url}> |`), "duración de " + v.url);
    assert.ok(README.includes(`](${v.url})`), "README: " + v.url);
  }
  const total = videos.reduce((a, v) => a + Number(v.segundos), 0);
  assert.ok(md.includes(`**Total:** ${mmss(total)},`), "total");
  // Duración: la Spec acepta la exposición «entero o por partes», así que cumple si el total va de 45 a 60 min o si cada
  // parte dura de 15 a 25 (en minutos enteros, como los declara el formulario del verificador). Resolución: 720p o más
  const estado = clave => md.split(/\r?\n/).find(l => l.startsWith("| `" + clave + "` |")).split("|")[3].trim();
  const min = s => Math.round(s / 60);
  const okDuracion = (min(total) >= 45 && min(total) <= 60) || (videos.length > 1 && videos.every(v => min(Number(v.segundos)) >= 15 && min(Number(v.segundos)) <= 25));
  assert.equal(estado("duracion") === "Cumple", okDuracion, "duracion: " + estado("duracion"));
  assert.equal(estado("resolucion") === "Cumple", videos.every(v => parseInt(v.resolucion_max, 10) >= 720), "resolucion");
  assert.equal(estado("videos_url"), "Cumple");
  assert.equal(estado("ppt"), "Cumple");
  assert.equal(estado("notebook"), "Cumple");
  // La PPT (.pptx es un ZIP) y el guion existen y no están vacíos
  for (const [p, firma] of [[["docs", "entrega", "S15_EquipoA_Presentacion.pptx"], "PK"], [["docs", "entrega", "S15_EquipoA_Presentacion.pdf"], "%PDF"],
    [["docs", "video", "S15_EquipoA_Guion_Voz_Video.pdf"], "%PDF"]]) {
    const f = ruta(...p);
    assert.ok(existsSync(f), f);
    assert.equal(readFileSync(f).subarray(0, firma.length).toString("latin1"), firma, f);
  }
  // Ya no queda ningún entregable pendiente
  assert.doesNotMatch(md, /Pendiente/);
});
