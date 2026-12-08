/* Cómo funciona (como-funciona.html) — módulo nuevo del proyecto final (T-134, línea C del Lab 15). Hace visible el
   modelo conceptual del sistema: «GitHub Actions calcula, GitHub Pages publica y tu navegador lee los JSON».
   Análisis de tareas y prototipo: docs/prototipos/S15_como_funciona/. Estructura de clasificacion.js: modelo de vista
   puro (exportado para las pruebas) + pintado + EIA.modulo. Ninguna cifra escrita a mano: el número de activos, de
   modelos y de archivos, las fechas, las versiones y los cortes se leen de los JSON del contrato (D-01).
   Mejora progresiva: el estado de la última ejecución de cada workflow se lee de la API pública de GitHub; si no
   responde, la página sigue completa y ofrece el enlace a Actions (el service worker no guarda otros orígenes). */
(function (global) {
  "use strict";
  const comun = global.EIA ? global : require("./common.js");
  const EIA = comun.EIA;

  /** Los archivos del contrato de datos (docs/CONTRATO_DATOS.md), en el mismo orden que sw.js. */
  const ARCHIVOS = ["01_universo_tickers.json", "02_precios_sinteticos_504d.json", "03_ohlcv_sintetico_120d.json",
    "04_matriz_correlacion_covarianza.json", "05_clasificadores_binarios.json", "06_regresores_precio_30d.json",
    "07_optimizador_markowitz_nsga.json", "08_portafolios_3_niveles_riesgo.json", "09_backtesting_portafolios.json",
    "10_dashboard_mercado.json", "11_watchlist_alertas_portafolio_demo.json", "12_leaderboard_liga.json", "13_patrones_y_parametros.json"];
  /** Workflows de .github/workflows: [archivo, clave i18n de su nombre]. */
  const WORKFLOWS = [["actualizar-datos.yml", "como.wf_datos"], ["qa.yml", "como.wf_qa"]];
  /** Qué se ejecuta dónde: [tarea (clave como.tarea_*), dónde (py | nav), bibliotecas de Python cuya versión publica
      meta.json, o «@clave» / nombre propio de lo que se usa en el navegador]. */
  const TAREAS = [
    ["descargar", "py", ["yfinance"]],
    ["entrenar", "py", ["scikit-learn", "xgboost", "lightgbm", "torch"]],
    ["optimizar", "py", ["cvxpy", "pymoo"]],
    ["validar", "py", ["@como.con_validador"]],
    ["dibujar", "nav", ["Apache ECharts"]],
    ["simular", "nav", ["@como.con_almacen"]],
    ["recalcular", "nav", ["@como.con_workers"]]
  ];
  /** Nombre con el que se conoce cada paquete (los demás se escriben como en pip). */
  const NOMBRES = { xgboost: "XGBoost", lightgbm: "LightGBM", torch: "PyTorch" };
  const API = "https://api.github.com/repos/";
  const ESPERA_API_MS = 6000; // la página no espera más a GitHub: después muestra el enlace a Actions

  /** Pura: los cuatro pasos del recorrido de los datos. c = {activos, modelos, archivos, version}. */
  function pasos(modo, c) {
    const real = modo === "real";
    return [
      { id: "generar", donde: real ? "py" : "curso", clave: real ? "como.paso1_real" : "como.paso1_profesor", params: { activos: c.activos, modelos: c.modelos } },
      // Real: valida el bot antes de publicar (versión del contrato en meta.json). DataLab: lo valida QA en cada cambio
      { id: "validar", donde: "py", clave: real ? "como.paso2_real" : "como.paso2_profesor", params: { archivos: c.archivos, version: c.version } },
      { id: "publicar", donde: "pages", clave: "como.paso3", params: { carpeta: real ? "data_real/" : "data/" } },
      { id: "leer", donde: "nav", clave: "como.paso4", params: {} }
    ];
  }
  /** Pura: conteos para el flujo, desde los JSON del modo en uso (null si falta un archivo opcional). */
  function cuenta(c01, c05, c06, metaReal, modo) {
    const modelos = c05 && c06 ? c05.modelos.length + c06.modelos.length : null;
    return { activos: Array.isArray(c01) ? c01.length : null, modelos, archivos: ARCHIVOS.length,
      version: modo === "real" && metaReal && metaReal.disponible ? metaReal.version_contrato || null : null };
  }
  /** Pura: frescura de cada modo. mp y mr son EIA.meta("profesor") y EIA.meta("real"). */
  function frescura(mp, mr, modo) {
    const m = mr || {}, ok = Array.isArray(m.tickers_ok) ? m.tickers_ok.length : null;
    const malos = Array.isArray(m.tickers_con_problemas) ? m.tickers_con_problemas.length : 0;
    return [
      { modo: "profesor", en_uso: modo !== "real", disponible: !!(mp && mp.disponible), estado: "fijo",
        fecha: mp && mp.fecha_corte, generado: mp && mp.generado_en },
      { modo: "real", en_uso: modo === "real", disponible: !!m.disponible, estado: !m.disponible ? "sin_datos" : m.vencido ? "vencido" : "al_dia",
        fecha: m.fecha_corte, generado: m.generado_en, antiguedad: m.antiguedad_habiles, duracion: m.duracion_s,
        ejecucion: m.metodologia && m.metodologia.modo, activos_ok: ok, activos_total: ok === null ? null : ok + malos }
    ];
  }
  /** Pura: filas de «Qué se ejecuta dónde» con las versiones de meta.json (null si no se publicaron). */
  function donde(versiones) {
    const v = versiones || {};
    return TAREAS.map(([tarea, lugar, con]) => ({ tarea, lugar,
      con: con.map(n => n[0] === "@" ? { clave: n.slice(1) } : { nombre: NOMBRES[n] || n, version: n in v ? v[n] : null, python: lugar === "py" }) }));
  }
  /** Pura: los cortes mensuales, del más reciente al más antiguo (EIA.ordenarCortes, la misma regla del selector). */
  function cortes(ix) {
    if (!ix || !Array.isArray(ix.cortes) || !ix.cortes.length) return { lista: [], ultimo: null };
    const lista = EIA.ordenarCortes(ix);
    return { lista, ultimo: lista[0] };
  }
  /** Pura: estado de la última ejecución de un workflow (objeto de la API de GitHub), con palabra y símbolo. */
  function estadoEjecucion(run) {
    if (!run) return { estado: "sin_ejecuciones", simbolo: "–" };
    const base = { fecha: run.run_started_at || run.created_at, url: run.html_url, evento: run.event };
    if (run.status !== "completed") return Object.assign(base, { estado: "en_curso", simbolo: "…" });
    if (run.conclusion === "success") return Object.assign(base, { estado: "correcta", simbolo: "✓" });
    if (run.conclusion === "failure" || run.conclusion === "timed_out") return Object.assign(base, { estado: "fallo", simbolo: "✗" });
    return Object.assign(base, { estado: "otro", simbolo: "■", conclusion: run.conclusion });
  }
  /** Pura: URL de la API pública de GitHub con la última ejecución del workflow en main. */
  function urlApi(repo, archivo) {
    const ruta = repo.replace(/^https:\/\/github\.com\//, "");
    return `${API}${ruta}/actions/workflows/${encodeURIComponent(archivo)}/runs?branch=main&per_page=1`;
  }

  const Como = { ARCHIVOS, WORKFLOWS, TAREAS, NOMBRES, pasos, cuenta, frescura, donde, cortes, estadoEjecucion, urlApi };
  if (typeof module !== "undefined" && module.exports) module.exports = Como;
  if (typeof document === "undefined") return;

  /* ───────────── Pintado ───────────── */
  const { $ } = comun, esc = EIA.esc, t = (k, p) => EIA.t(k, p);
  const CHIP = { py: "cf-py", pages: "cf-pages", nav: "cf-nav", curso: "cf-curso" };
  const chip = lugar => `<span class="cf-chip ${CHIP[lugar]}">${esc(t("como.donde_" + lugar))}</span>`;
  const fila = (dt, dd) => `<div><dt>${esc(dt)}</dt><dd>${dd}</dd></div>`;
  const externo = (url, texto) => `<a href="${esc(url)}" rel="noopener" target="_blank">${esc(texto)}${EIA.ui.icono("externo")}<span class="sr"> ${esc(t("acerca.ventana_nueva"))}</span></a>`;
  let consulta = null, pintadas = 0; // la consulta a GitHub de esta visita (promesa) y el número del último pintado

  function pintarFlujo(D) {
    const modo = EIA.modo(), c = cuenta(D.c01, D.c05, D.c06, D.metaReal, modo);
    // EIA.t da formato a los enteros; lo que falta (un archivo opcional que no llegó) se dice con «—»
    const p = x => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, v === null || v === undefined ? "—" : v]));
    $("#flujo").innerHTML = pasos(modo, c).map(s => `<li><h3>${esc(t("como.paso_" + s.id))}</h3>
<p>${esc(t(s.clave, p(s.params)))}</p>${chip(s.donde)}</li>`).join("");
  }

  function pintarFrescura(D) {
    const modo = EIA.modo();
    $("#frescura").innerHTML = frescura(D.metaProfesor, D.metaReal, modo).map(f => {
      const titulo = t(f.modo === "real" ? "shell.modo_real_sin_fecha" : "shell.modo_profesor_sin_fecha") + (f.en_uso ? " " + t("como.en_uso") : "");
      let cuerpo;
      if (!f.disponible) cuerpo = `<p class="mut">${esc(t(f.modo === "real" ? "como.real_sin" : "como.profesor_sin"))}</p>`;
      else if (f.modo === "profesor") {
        cuerpo = `<dl class="cf-datos">${fila(t("como.fecha_escenario"), esc(EIA.fmt.fecha(f.fecha, "larga")))}${
          f.generado ? fila(t("como.generado"), esc(EIA.fmt.fecha(f.generado, "larga"))) : ""}${
          fila(t("como.estado"), `<span aria-hidden="true">■</span> ${esc(t("como.estado_fijo"))}`)}</dl>`;
      } else {
        const estado = f.estado === "vencido" ? `<span aria-hidden="true">⚠</span> ${esc(t("como.estado_vencido"))}` : `<span aria-hidden="true">✓</span> ${esc(t("como.estado_al_dia"))}`;
        cuerpo = `<dl class="cf-datos">${fila(t("como.fecha_corte"), esc(EIA.fmt.fecha(f.fecha, "larga")))}${
          f.generado ? fila(t("como.generado"), esc(EIA.fmt.fechaHora(f.generado))) : ""}${
          Number.isFinite(f.antiguedad) ? fila(t("como.antiguedad"), esc(t("como.dias_habiles", { n: f.antiguedad }))) : ""}${
          fila(t("como.estado"), estado)}${
          f.activos_total !== null ? fila(t("como.activos_ok"), esc(t("como.n_de_n", { n: f.activos_ok, total: f.activos_total }))) : ""}${
          Number.isFinite(f.duracion) ? fila(t("como.duracion"), esc(t("como.segundos", { n: EIA.fmt.num(f.duracion, 1) }))) : ""}${
          f.ejecucion ? fila(t("como.ejecucion"), `<code>${esc(f.ejecucion)}</code>`) : ""}</dl>`;
      }
      return `<div class="cf-modo${f.en_uso ? " en-uso" : ""}"><h3>${esc(titulo)}</h3>${cuerpo}</div>`;
    }).join("");
  }

  function pintarDonde(D) {
    const versiones = D.metaReal && D.metaReal.metodologia && D.metaReal.metodologia.versiones;
    const con = c => c.clave ? esc(t(c.clave)) : `${esc(c.nombre)}${c.python ? ` <bdi>${esc(c.version || "—")}</bdi>` : ""}`;
    const titulo = t("como.donde_titulo");
    $("#donde").innerHTML = `<div class="tw" role="region" tabindex="0" aria-label="${esc(t("comun.tabla_region", { titulo }))}"><table><caption class="sr">${esc(titulo)}</caption>
<thead><tr><th scope="col" class="l">${esc(t("como.col_tarea"))}</th><th scope="col" class="l">${esc(t("como.col_donde"))}</th><th scope="col" class="l">${esc(t("como.col_con"))}</th></tr></thead><tbody>${
      donde(versiones).map(r => `<tr><th scope="row" class="l">${esc(t("como.tarea_" + r.tarea))}</th><td class="l">${chip(r.lugar)}</td><td class="l">${r.con.map(con).join(", ")}</td></tr>`).join("")}</tbody></table></div>${
      versiones ? `<p class="mut">${esc(t("como.versiones_fuente"))}</p>` : ""}`;
  }

  function pintarCortes(D) {
    const c = cortes(D.ix), caja = $("#cortes");
    if (!c.lista.length) { caja.innerHTML = `<p class="mut">${esc(t("como.cortes_sin"))}</p>`; return; }
    const real = EIA.modo() === "real", fecha = f => EIA.fmt.fecha(f, "larga");
    caja.innerHTML = `<p>${esc(t("como.cortes_resumen", { n: c.lista.length, ultimo: fecha(c.ultimo) }))}</p>
<p class="mut">${esc(t(real ? "como.cortes_ayuda_real" : "como.cortes_ayuda_profesor"))}</p>
<ul class="cf-cortes">${c.lista.map(f => real
      ? `<li><button type="button" data-corte="${esc(f)}">${esc(t("como.ver_corte", { fecha: fecha(f) }))}</button></li>`
      : `<li><span>${esc(fecha(f))}</span></li>`).join("")}</ul>`;
    caja.querySelectorAll("[data-corte]").forEach(b => b.addEventListener("click", () => {
      // El último corte son los archivos de la raíz de data_real/: se elige quitando el corte histórico
      EIA.setCorte(b.dataset.corte === c.ultimo ? null : b.dataset.corte);
      global.location.href = "clasificacion.html";
    }));
  }

  function pintarFuente() {
    const repo = EIA.REPO;
    $("#fuente").innerHTML = [
      ...WORKFLOWS.map(([archivo, clave]) => `<li>${externo(`${repo}/blob/main/.github/workflows/${archivo}`, t("como.ver_workflow", { nombre: t(clave), archivo }))}</li>`),
      `<li>${externo(`${repo}/actions`, t("como.ver_actions"))}</li>`,
      `<li>${externo(`${repo}/blob/main/docs/CONTRATO_DATOS.md`, t("como.ver_contrato"))}</li>`,
      `<li>${externo(`${repo}/tree/main/${EIA.modo() === "real" ? "data_real" : "data"}`, t("como.ver_json", { carpeta: EIA.modo() === "real" ? "data_real/" : "data/" }))}</li>`
    ].join("");
    consultarEjecuciones(repo);
  }

  /** Mejora progresiva: la última ejecución de cada workflow, desde la API pública de GitHub (sin token, 60 consultas por
      hora). Se consulta una sola vez por visita: al cambiar de idioma, de modo o de corte la página se repinta con la
      misma respuesta (o el mismo fallo), sin volver a pedirla. */
  function pedirEjecuciones(repo) {
    if (consulta) return consulta;
    const control = new AbortController(), reloj = setTimeout(() => control.abort(), ESPERA_API_MS);
    consulta = Promise.all(WORKFLOWS.map(async ([archivo, clave]) => {
      const r = await fetch(urlApi(repo, archivo), { signal: control.signal, headers: { Accept: "application/vnd.github+json" } });
      if (!r.ok) throw new Error(String(r.status));
      const j = await r.json();
      return [clave, estadoEjecucion((j.workflow_runs || [])[0])];
    }));
    consulta.then(() => clearTimeout(reloj), () => clearTimeout(reloj));
    return consulta;
  }
  async function consultarEjecuciones(repo) {
    const caja = $("#ejecuciones"), vuelta = ++pintadas;
    if (!consulta) caja.innerHTML = `<p class="mut" role="status">${esc(t("como.consultando"))}</p>`;
    try {
      const filas = await pedirEjecuciones(repo);
      if (vuelta !== pintadas) return;
      // Lista de definiciones (workflow → estado), como la frescura: sin «nombre: estado» armado a mano, que cada idioma
      // puntúa a su modo. El estado va con palabra y símbolo; « · » es el separador neutro del sitio
      caja.innerHTML = `<dl class="cf-datos">${filas.map(([clave, e]) => fila(t(clave), `<span aria-hidden="true">${esc(e.simbolo)}</span> ${esc(t("como.run_" + e.estado))}${
        e.fecha ? ` · <time datetime="${esc(e.fecha)}" title="${esc(EIA.fmt.fechaHora(e.fecha))}">${esc(EIA.fmt.hace(e.fecha))}</time>` : ""}${
        e.url ? ` · ${externo(e.url, t("como.ver_ejecucion"))}` : ""}`)).join("")}</dl>`;
    } catch (e) {
      if (vuelta !== pintadas) return;
      caja.innerHTML = `<p>${esc(t("como.api_sin"))} ${externo(`${repo}/actions`, t("como.ver_actions"))}</p>`;
    }
  }

  function pintar(D) {
    pintarFlujo(D);
    pintarFrescura(D);
    pintarDonde(D);
    pintarCortes(D);
    pintarFuente();
  }

  EIA.modulo({
    id: "como",
    async cargar() {
      const opcional = p => p.catch(() => null);
      // Los dos modos siempre: la frescura los compara. El índice de cortes es de Reales · Yahoo aunque el modo en uso sea DataLab
      const [metaProfesor, metaReal] = await EIA.todos([EIA.meta("profesor"), EIA.meta("real")]);
      // El recorrido describe la publicación vigente (la raíz de data_real/), no el corte histórico elegido en Clasificación:
      // corte null. Así, elegir un corte aquí no vuelve a descargar 05 y 06 justo antes de ir a Clasificación
      const vigente = { corte: null };
      const [c01, c05, c06, ix] = await EIA.todos([opcional(EIA.datos(ARCHIVOS[0])), opcional(EIA.datos(ARCHIVOS[4], vigente)), opcional(EIA.datos(ARCHIVOS[5], vigente)),
        metaReal.disponible ? opcional(EIA.datos("cortes/index.json", { modo: "real" })) : Promise.resolve(null)]);
      return { metaProfesor, metaReal, c01, c05, c06, ix };
    },
    pintar
  });
})(typeof window !== "undefined" ? window : globalThis);
