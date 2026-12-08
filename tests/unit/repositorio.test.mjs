// README y documentación para el evaluador (T-135, rúbrica del Lab 15: «repositorio público, QA en verde, README
// propio»). El README describe el repositorio: si un enlace se rompe, si una página cambia o si un workflow cambia de
// horario o de permisos, estas pruebas fallan en lugar de dejar el README desactualizado.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { leer, ruta, PAGINAS, PAGINAS_SITIO } from "./_util.mjs";

const README = leer("README.md");
const DOCS = ["README.md", "docs/curso/S15_temas_T03_T14.md", "docs/prototipos/S15_como_funciona/README.md"];
const SITIO = "https://josmart04.github.io/EquipoA_ErnestoInvestingAI/";

/** Enlaces relativos de un Markdown (sin http, mailto ni anclas internas), resueltos desde la carpeta del archivo. */
function enlacesRelativos(archivo) {
  const md = leer(archivo).replace(/```[\s\S]*?```/g, "");
  return [...md.matchAll(/\]\(([^)\s]+)\)/g)].map(m => m[1])
    .filter(u => !/^(https?:|mailto:|#)/.test(u))
    .map(u => ({ u, destino: join(dirname(ruta(archivo)), decodeURIComponent(u.split("#")[0])) }));
}

test("los enlaces relativos del README, del mapa de temas y del prototipo apuntan a archivos que existen", () => {
  for (const archivo of DOCS) {
    const enlaces = enlacesRelativos(archivo);
    assert.ok(enlaces.length > 0, archivo + " sin enlaces relativos");
    for (const { u, destino } of enlaces) assert.ok(existsSync(destino), `${archivo}: ${u}`);
  }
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
