// Cómo funciona (T-134, línea C del Lab 15): el módulo nuevo en los dos modos, el selector de cortes, la mejora progresiva
// con la API de GitHub (simulada en soporte.mjs; aquí se cambia para probar sus otros estados) y los idiomas con otra
// escritura y dirección. axe y el registro de páginas de apoyo ya la cubren en a11y/ y pwa.spec (paginasSoporte).
// Ninguna cifra escrita a mano: los textos esperados salen de locales/ y los números, de los JSON del contrato.
import { test, expect, leerJSON, sinDesborde, ejecucionSimulada } from './soporte.mjs';

/** Texto de una clave con sus parámetros, como EIA.t (sin plural). */
const llenar = (s, p = {}) => s.replace(/\{(\w+)\}/g, (_, k) => String(p[k]));
const entero = (n, tag = 'es-PE') => new Intl.NumberFormat(tag).format(n);
/** Abre la página y espera a que termine la carga inicial y la consulta a GitHub. */
async function abrir(page, consulta) {
  await page.goto('/como-funciona.html?' + consulta);
  await page.waitForFunction(() => !document.documentElement.classList.contains('carga-inicial'));
  await expect(page.locator('#flujo > li')).toHaveCount(4);
  // Antes de navegar o recargar, que no quede nada cargando (si no, la navegación aborta la solicitud y cuenta como fallo)
  await page.waitForLoadState('networkidle');
}
/** Respuesta de la API para un workflow con el estado dado. */
const run = (status, conclusion) => ({ total_count: 1, workflow_runs: [Object.assign({}, ejecucionSimulada.workflow_runs[0], { status, conclusion })] });

test('DataLab: el recorrido en cuatro pasos, la frescura de los dos modos y el estado de los workflows', async ({ page }) => {
  const es = (await leerJSON('locales/es-PE.json')).como, shell = (await leerJSON('locales/es-PE.json')).shell;
  const [c01, c05, c06] = await Promise.all(['01_universo_tickers.json', '05_clasificadores_binarios.json', '06_regresores_precio_30d.json'].map(a => leerJSON('data/' + a)));
  await abrir(page, 'lang=es-PE');
  const pasos = page.locator('#flujo > li');
  await expect(pasos.nth(0)).toContainText(llenar(es.paso1_profesor, { activos: entero(c01.length), modelos: entero(c05.modelos.length + c06.modelos.length) }));
  await expect(pasos.nth(0).locator('.cf-chip')).toHaveText(es.donde_curso);
  await expect(pasos.nth(2)).toContainText(llenar(es.paso3, { carpeta: 'data/' }));
  await expect(pasos.nth(3).locator('.cf-chip')).toHaveText(es.donde_nav);
  // Los dos modos lado a lado; el que está en uso, marcado con palabra (no solo con el borde)
  await expect(page.locator('#frescura .cf-modo')).toHaveCount(2);
  await expect(page.locator('#frescura .cf-modo.en-uso h3')).toHaveText(shell.modo_profesor_sin_fecha + ' ' + es.en_uso);
  await expect(page.locator('#frescura .cf-modo.en-uso')).toContainText(es.estado_fijo);
  // Qué se ejecuta dónde: una fila por tarea, con su cabecera de fila
  await expect(page.locator('#donde tbody th[scope="row"]')).toHaveCount(7);
  // En DataLab los cortes se listan, pero no se abren (son de Reales · Yahoo)
  await expect(page.locator('#cortes button')).toHaveCount(0);
  await expect(page.locator('#cortes')).toContainText(es.cortes_ayuda_profesor);
  // Fuente: los dos workflows, Actions, el contrato y los JSON, en pestaña nueva
  await expect(page.locator('#fuente a[target="_blank"][rel="noopener"]')).toHaveCount(5);
  await expect(page.locator('#fuente a').last()).toHaveAttribute('href', /\/tree\/main\/data$/);
  // Última ejecución de cada workflow (API simulada: correcta), con palabra y símbolo
  await expect(page.locator('#ejecuciones dt')).toHaveText([es.wf_datos, es.wf_qa]);
  for (const dd of await page.locator('#ejecuciones dd').all()) {
    await expect(dd).toContainText(es.run_correcta);
    await expect(dd.locator('[aria-hidden="true"]').first()).toHaveText('✓');
    await expect(dd.locator('a')).toHaveAttribute('href', ejecucionSimulada.workflow_runs[0].html_url);
  }
  await sinDesborde(page);
});

test('Reales · Yahoo: pasos con Python y la versión del contrato, y un botón por corte que abre Clasificación en esa fecha', async ({ page }) => {
  const es = (await leerJSON('locales/es-PE.json')).como, meta = await leerJSON('data_real/meta.json');
  const ix = await leerJSON('data_real/cortes/index.json');
  const [c01, c05, c06] = await Promise.all(['01_universo_tickers.json', '05_clasificadores_binarios.json', '06_regresores_precio_30d.json'].map(a => leerJSON('data_real/' + a)));
  const paso1 = llenar(es.paso1_real, { activos: entero(c01.length), modelos: entero(c05.modelos.length + c06.modelos.length) });
  await abrir(page, 'modo=real&lang=es-PE');
  const pasos = page.locator('#flujo > li');
  await expect(pasos.nth(0)).toContainText(paso1);
  await expect(pasos.nth(0).locator('.cf-chip')).toHaveText(es.donde_py);
  await expect(pasos.nth(1)).toContainText(meta.version_contrato);
  await expect(pasos.nth(2)).toContainText('data_real/');
  const total = meta.tickers_ok.length + meta.tickers_con_problemas.length;
  await expect(page.locator('#frescura .cf-modo.en-uso')).toContainText(llenar(es.n_de_n, { n: entero(meta.tickers_ok.length), total: entero(total) }));
  // Versiones de Python publicadas por el bot (meta.json), no escritas en la página
  await expect(page.locator('#donde')).toContainText(meta.metodologia.versiones.yfinance);
  await expect(page.locator('#donde')).toContainText(es.versiones_fuente);
  // Un botón por corte: los del índice y el último (la raíz de data_real/)
  const botones = page.locator('#cortes button[data-corte]');
  await expect(botones).toHaveCount(new Set([...ix.cortes, ix.ultimo].filter(Boolean)).size);
  await expect(botones.first()).toHaveAttribute('data-corte', ix.ultimo);
  const antiguo = await botones.last().getAttribute('data-corte');
  await botones.last().click();
  await page.waitForURL(/\/clasificacion\.html$/);
  await expect(page.locator('#corte')).toHaveValue(antiguo);
  await page.waitForLoadState('networkidle');
  // El último corte se elige quitando el histórico: Clasificación vuelve a los archivos de la raíz
  await abrir(page, 'modo=real&lang=es-PE');
  // Con un corte histórico elegido, el recorrido sigue describiendo la publicación vigente (la raíz de data_real/)
  await expect(pasos.nth(0)).toContainText(paso1);
  await botones.first().click();
  await page.waitForURL(/\/clasificacion\.html$/);
  await expect(page.locator('#corte')).toHaveValue(ix.ultimo);
  await page.waitForLoadState('networkidle');
  expect(await page.evaluate(() => localStorage.getItem('eia_corte'))).toBeNull();
});

test('Cambiar de modo repinta el recorrido y los cortes sin recargar ni volver a consultar GitHub', async ({ page }) => {
  // La API sin token admite 60 consultas por hora: una por workflow y por visita, aunque la página se repinte
  const consultas = [];
  page.on('request', r => { if (r.url().startsWith('https://api.github.com/')) consultas.push(r.url()); });
  await abrir(page, 'lang=es-PE');
  const porVisita = consultas.length;
  expect(porVisita).toBe(await page.locator('#ejecuciones dd').count());
  await expect(page.locator('#flujo > li').nth(2)).not.toContainText('data_real/');
  await page.locator('#ctl-modo [data-modo="real"]').click();
  await expect(page.locator('#flujo > li').nth(2)).toContainText('data_real/');
  await expect(page.locator('#cortes button[data-corte]').first()).toBeVisible();
  await expect(page.locator('#fuente a').last()).toHaveAttribute('href', /\/tree\/main\/data_real$/);
  await page.locator('#ctl-modo [data-modo="profesor"]').click();
  await expect(page.locator('#cortes button')).toHaveCount(0);
  await expect(page.locator('#ejecuciones dd')).toHaveCount(porVisita);
  expect(consultas).toHaveLength(porVisita);
});

test('Si GitHub no responde, la página sigue completa y ofrece el enlace a Actions', async ({ page }) => {
  const es = (await leerJSON('locales/es-PE.json')).como;
  await page.route('https://api.github.com/**', route => route.fulfill({ status: 503, json: { message: 'Service Unavailable' } }));
  await abrir(page, 'lang=es-PE');
  await expect(page.locator('#ejecuciones')).toContainText(es.api_sin);
  await expect(page.locator('#ejecuciones a')).toHaveAttribute('href', /\/actions$/);
  await expect(page.locator('#ejecuciones dd')).toHaveCount(0);
  await expect(page.locator('#frescura .cf-modo')).toHaveCount(2);
});

test('Una ejecución en curso y una fallida se dicen con palabra y símbolo, no solo con color', async ({ page }) => {
  const es = (await leerJSON('locales/es-PE.json')).como;
  await page.route('https://api.github.com/**', route => route.fulfill({ json: route.request().url().includes('/qa.yml/') ? run('completed', 'failure') : run('in_progress', null) }));
  await abrir(page, 'lang=es-PE');
  const estado = nombre => page.locator('#ejecuciones dl > div').filter({ has: page.getByText(nombre, { exact: true }) }).locator('dd');
  await expect(page.locator('#ejecuciones dd')).toHaveCount(2);
  await expect(estado(es.wf_datos)).toContainText(es.run_en_curso);
  await expect(estado(es.wf_datos).locator('[aria-hidden="true"]').first()).toHaveText('…');
  await expect(estado(es.wf_qa)).toContainText(es.run_fallo);
  await expect(estado(es.wf_qa).locator('[aria-hidden="true"]').first()).toHaveText('✗');
});

for (const tag of ['en-US', 'ar-EG']) {
  test('Cómo funciona en ' + tag + ': textos del idioma, dirección del documento y sin desborde', async ({ page }) => {
    const dic = await leerJSON('locales/' + tag + '.json'), indice = await leerJSON('locales/index.json');
    const dir = indice.idiomas.find(i => i.tag === tag).dir;
    await abrir(page, 'lang=' + tag);
    await expect(page.locator('html')).toHaveAttribute('dir', dir);
    await expect(page.locator('h1')).toHaveText(dic.como.titulo);
    await expect(page.locator('#flujo > li').nth(0).locator('.cf-chip')).toHaveText(dic.como.donde_curso);
    await expect(page.locator('#ejecuciones dd').first()).toContainText(dic.como.run_correcta);
    await sinDesborde(page);
  });
}
