// Correcciones de la evaluación del proyecto final (Lab 15, T-133). Cada hallazgo de
// docs/evaluacion/S15_hallazgos_evaluacion_IA.csv se reproduce aquí en el sitio, tal como se encontró, para comprobar que
// ya no ocurre y que no vuelve. Un caso por hallazgo; los que dependen del ancho usan el de la evaluación.
import { test, expect, leerJSON } from './soporte.mjs';

const ESPACIADO_C36 = '*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}';
const soloUno = (info, tipo) => !info.project.name.startsWith(tipo) || info.project.name.endsWith('dark');

/** Tab hasta que el foco cumpla la condición (como una persona con teclado). */
async function tabHasta(page, cond, max = 90) {
  for (let i = 0; i < max; i++) { await page.keyboard.press('Tab'); if (await page.evaluate(cond)) return true; }
  return false;
}
/** Antes de navegar o recargar: que no quede nada cargando (si no, la navegación aborta la solicitud y cuenta como fallo). */
const enReposo = page => page.waitForLoadState('networkidle');
/** Espera a que el núcleo termine de pintar la página: con la máquina cargada, un Tab pulsado mientras se repinta la barra
    se pierde y la cuenta de Tab empieza de nuevo. */
async function lista(page) {
  await page.waitForFunction(() => !document.documentElement.classList.contains('carga-inicial') && !document.querySelector('main[aria-busy=true]'));
  await enReposo(page);
}
/** Abre una página del sitio y espera a que esté lista. */
async function abrir(page, url) { await page.goto(url); await lista(page); }
/** ¿El elemento enfocado se cruza con la caja de la capa? */
const cruzaCon = (page, capa) => page.evaluate(sel => {
  const r = document.activeElement.getBoundingClientRect(), c = document.querySelector(sel).getBoundingClientRect();
  return !(r.right <= c.left || r.left >= c.right || r.bottom <= c.top || r.top >= c.bottom);
}, capa);

test('H-01: con «reducir movimiento» la cinta se enfoca, tiene nombre y se desplaza con las flechas', async ({ page }, info) => {
  test.skip(soloUno(info, 'escritorio'), 'un caso basta');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await abrir(page, '/watchlist.html?lang=es-PE');
  const v = page.locator('.cinta-ventana');
  await expect(v).toHaveAttribute('tabindex', '0');
  await expect(v).toHaveAccessibleName('Cotizaciones: desplázate con las flechas');
  expect(await tabHasta(page, () => document.activeElement && document.activeElement.classList.contains('cinta-ventana'))).toBe(true);
  for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowRight');
  await expect.poll(() => v.evaluate(e => e.scrollLeft)).toBeGreaterThan(0);
  // Con la animación no se desplaza a mano: no agrega una parada de tabulación
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await enReposo(page);
  await page.reload(); await lista(page);
  await expect(page.locator('.cinta-ventana li').first()).toBeAttached(); // la cinta ya se pintó
  await expect(page.locator('.cinta-ventana')).not.toHaveAttribute('tabindex');
});

test('H-02: la franja «¿Primera vez aquí?» no tapa el control enfocado', async ({ page }, info) => {
  test.skip(soloUno(info, 'escritorio'), 'el ancho de la evaluación');
  await page.setViewportSize({ width: 1366, height: 768 });
  await abrir(page, '/index.html?lang=es-PE');
  await expect(page.locator('.franja-tour')).toBeVisible();
  expect(await tabHasta(page, () => document.activeElement && document.activeElement.id === 'velas-tab-g')).toBe(true);
  expect(await cruzaCon(page, '.franja-tour'), 'la pestaña «Gráfico» queda por encima de la franja').toBe(false);
  // Al descartar la franja, la reserva de abajo vuelve a cero
  await page.locator('.franja-tour [data-franja="no"]').click();
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--reserva-abajo').trim())).toBe('0px');
});

test('H-03: a 390 px, «Enviar orden» enfocado queda por encima de la franja «SIMULACIÓN»', async ({ page }, info) => {
  test.skip(soloUno(info, 'movil'), 'caso del celular');
  await abrir(page, '/trading.html?lang=es-PE');
  expect(await tabHasta(page, () => document.activeElement && document.activeElement.matches('#form-orden button[type=submit]'))).toBe(true);
  expect(await cruzaCon(page, '.franja-sim')).toBe(false);
});

test('H-04: la barra lateral marca los módulos con IA con una insignia de texto que también se lee', async ({ page }, info) => {
  test.skip(soloUno(info, 'escritorio'), 'la barra lateral fija es de escritorio');
  await abrir(page, '/index.html?lang=es-PE');
  const nav = page.locator('#nav-modulos');
  await expect(nav.locator('.insignia-ia')).toHaveCount(6);
  await expect(nav).not.toContainText('★');
  // El nombre es el texto visible (WCAG 2.5.3) y «usa modelos de IA» llega como descripción; el tooltip lo dice todo
  const clasificacion = nav.getByRole('link', { name: 'Clasificación', exact: true });
  await expect(clasificacion).toBeVisible();
  await expect(clasificacion).toHaveAccessibleDescription('usa modelos de IA');
  await expect(clasificacion).toHaveAttribute('title', 'Clasificación, usa modelos de IA');
  const dashboard = nav.getByRole('link', { name: 'Dashboard', exact: true });
  await expect(dashboard).toBeVisible();
  await expect(dashboard).not.toHaveAttribute('aria-describedby');
});

test('H-05: el Dashboard, Detalle de activo y el Comparador dicen de dónde salen la volatilidad y la beta', async ({ page }, info) => {
  test.skip(soloUno(info, 'escritorio'), 'un caso basta');
  const es = await leerJSON('locales/es-PE.json');
  await abrir(page, '/index.html?lang=es-PE');
  await expect(page.locator('#nota-riesgo')).toHaveText(es.dashboard.nota_riesgo_profesor);
  await enReposo(page);
  await abrir(page, '/activo.html?t=AAPL&lang=es-PE');
  await expect(page.locator('#nota-riesgo')).toHaveText(es.dashboard.nota_riesgo_profesor);
  // La nota la pinta el núcleo (data-i18n-modo) y cambia con el modo sin recargar
  await page.locator('[data-modo="real"]').first().click();
  await expect(page.locator('#nota-riesgo')).toHaveText(es.dashboard.nota_riesgo_real);
  await lista(page);
  await page.locator('[data-modo="profesor"]').first().click();
  await expect(page.locator('#nota-riesgo')).toHaveText(es.dashboard.nota_riesgo_profesor);
  await lista(page);
  await abrir(page, '/comparador.html?lang=es-PE');
  await expect(page.locator('#nota-difiere')).toHaveText(es.comparador.nota_difiere_profesor);
});

test('H-06: Recomendaciones filtra por señal y por la watchlist, con el estado en la URL', async ({ page }, info) => {
  test.skip(soloUno(info, 'escritorio'), 'un caso basta');
  await abrir(page, '/recomendaciones.html?lang=es-PE');
  const tarjetas = page.locator('#tarjetas .reco');
  await expect(tarjetas.first()).toBeVisible();
  const total = await tarjetas.count();
  await page.locator('#filtro-senal button[data-valor="BAJA"]').click();
  await expect(page).toHaveURL(/[?&]senal=BAJA/);
  await expect(tarjetas).not.toHaveCount(total);
  const bajas = await tarjetas.count();
  expect(bajas).toBeGreaterThan(0);
  expect(bajas).toBeLessThan(total);
  // Cada tarjeta que queda recomienda BAJA (el chip del encabezado, con palabra y símbolo)
  for (const t of await tarjetas.all()) {
    const chip = t.locator('.chip[data-senal]').first();
    await expect(chip).toHaveAttribute('data-senal', 'BAJA');
    await expect(chip).toContainText('▼');
  }
  await expect(page.locator('#reco-conteo')).toContainText(String(bajas));
  // La vista se conserva al recargar
  await enReposo(page);
  await page.reload(); await lista(page);
  await expect(page.locator('#filtro-senal button[data-valor="BAJA"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(tarjetas).toHaveCount(bajas);
  // «Solo mi watchlist»
  await page.locator('#reco-solo-watch').check();
  await expect(page).toHaveURL(/[?&]watch=1/);
  const watch = await page.evaluate(() => EIA.watch.lista());
  for (const t of await tarjetas.all()) expect(watch).toContain((await t.getAttribute('id')).replace(/^reco-/, ''));
});

test('H-07: si no alcanza el efectivo, el error dice cuántas acciones sí se pueden comprar', async ({ page }, info) => {
  test.skip(soloUno(info, 'escritorio'), 'un caso basta');
  const c10 = await leerJSON('data/10_dashboard_mercado.json'), c11 = await leerJSON('data/11_watchlist_alertas_portafolio_demo.json');
  await abrir(page, '/trading.html?lang=es-PE');
  await expect(page.locator('#precio-actual')).not.toBeEmpty();
  const tk = await page.locator('#orden-activo').inputValue();
  const precio = c10.find(a => a.ticker === tk).ultimo, maximo = Math.floor(c11.portafolio_demo.efectivo / precio);
  await page.locator('#orden-cantidad').fill(String(maximo + 1));
  await page.locator('#form-orden button[type=submit]').click();
  await expect(page.locator('#orden-cantidad-error')).toHaveText(`No te alcanza el efectivo para esa orden: como máximo puedes comprar ${maximo}.`);
});

test('H-08: a 1366 px la tabla del universo cabe y los enlaces conservan el activo en su nombre', async ({ page }, info) => {
  test.skip(soloUno(info, 'escritorio'), 'el ancho de la evaluación');
  await page.setViewportSize({ width: 1366, height: 768 });
  await abrir(page, '/index.html?lang=es-PE');
  await expect(page.locator('#tabla-universo tbody tr').first()).toBeVisible();
  // Con Arial (en Linux, Liberation Sans, de métricas idénticas): el ancho no depende de la fuente del sistema, así la
  // prueba da lo mismo en Windows y en la CI. Arial es más ancha que Segoe UI, la fuente con la que se evaluó.
  await page.addStyleTag({ content: 'body { font-family: Arial, "Liberation Sans", sans-serif !important; }' });
  const tw = page.locator('#tabla-universo').locator('xpath=ancestor::div[contains(@class,"tw")]');
  const { ancho, visible } = await tw.evaluate(e => ({ ancho: e.scrollWidth, visible: e.clientWidth }));
  expect(ancho).toBeLessThanOrEqual(visible);
  const detalle = page.locator('#tabla-universo a[href="activo.html?t=AAPL"]');
  await expect(detalle).toHaveText('Detalle');
  await expect(detalle).toHaveAccessibleName('Detalle de AAPL');
});

test('H-09: en los formularios en fila, los rótulos quedan a la misma altura aunque un campo tenga ayuda o error', async ({ page }, info) => {
  test.skip(soloUno(info, 'escritorio'), 'en el celular los campos se apilan');
  await page.setViewportSize({ width: 1366, height: 768 });
  const alturas = sel => page.locator(sel).evaluateAll(ls => ls.map(l => Math.round(l.getBoundingClientRect().top)));
  await abrir(page, '/watchlist.html?lang=es-PE');
  // Se mide con la página ya pintada, y se sale cuando no queda nada por cargar (si no, la navegación aborta una solicitud)
  await expect(page.locator('#nuevo-ticker option').first()).toBeAttached();
  await enReposo(page);
  const w = await alturas('#form-alerta .row > div > label');
  expect(new Set(w).size, 'Activo, Condición y Umbral alineados').toBe(1);
  await abrir(page, '/trading.html?lang=es-PE');
  await expect(page.locator('#precio-actual')).not.toBeEmpty();
  await page.locator('#orden-cantidad').fill('0');
  await page.locator('#form-orden button[type=submit]').click();
  await expect(page.locator('#orden-cantidad-error')).not.toBeEmpty();
  const t = await alturas('#form-orden .row > div > label');
  expect(new Set(t).size, 'Activo y Cantidad alineados con el error a la vista').toBe(1);
});

test('H-10: los campos de fecha muestran el anillo de foco del sitio en cada segmento (día, mes, año)', async ({ page }, info) => {
  test.skip(soloUno(info, 'escritorio'), 'un caso basta');
  await abrir(page, '/ordenes.html?lang=es-PE');
  expect(await tabHasta(page, () => document.activeElement && document.activeElement.id === 'f-desde')).toBe(true);
  const contorno = () => page.locator('#f-desde').evaluate(e => { const s = getComputedStyle(e); return { estilo: s.outlineStyle, ancho: parseFloat(s.outlineWidth) }; });
  // En el primer segmento ya se veía; el hallazgo es el segundo: Tab pasa al mes dentro del mismo campo y
  // :focus-visible deja de aplicarse al campo (Chromium), así que el anillo se perdía
  for (let segmento = 0; segmento < 2; segmento++) {
    if (segmento) await page.keyboard.press('Tab');
    await expect(page.locator('#f-desde')).toBeFocused();
    const o = await contorno();
    expect(o.estilo, 'segmento ' + (segmento + 1)).toBe('solid');
    expect(o.ancho).toBeGreaterThanOrEqual(2);
  }
});

test('H-11: la ficha de la IA explica sus códigos', async ({ page }, info) => {
  test.skip(soloUno(info, 'escritorio'), 'un caso basta');
  const es = await leerJSON('locales/es-PE.json');
  await abrir(page, '/clasificacion.html?lang=es-PE');
  const ficha = page.locator('.ficha-ia');
  await expect(ficha.locator('abbr.pauta[title]')).toHaveCount(5);
  await expect(ficha.locator('abbr.pauta', { hasText: 'G10' })).toHaveAttribute('title', es.ficha.pauta_ignorar);
  await expect(ficha.locator('.ficha-fuente')).toContainText('Amershi et al.');
  await expect(ficha.locator('.ficha-fuente')).toContainText(`G17: ${es.ficha.pauta_controlas}`);
});

test('H-12: cada botón de datos describe qué datos son', async ({ page }, info) => {
  test.skip(soloUno(info, 'escritorio'), 'un caso basta');
  const es = await leerJSON('locales/es-PE.json');
  await abrir(page, '/index.html?lang=es-PE');
  await expect(page.locator('#ctl-modo [data-modo="profesor"]')).toHaveAccessibleDescription(es.shell.modo_profesor_desc);
  await expect(page.locator('#ctl-modo [data-modo="real"]')).toHaveAccessibleDescription(es.shell.modo_real_desc);
});

test('H-13: a 320 px con el espaciado de texto de 1.4.12, Regresión no se desplaza a lo ancho', async ({ page }, info) => {
  test.skip(soloUno(info, 'movil'), 'caso angosto');
  await page.setViewportSize({ width: 320, height: 640 });
  await abrir(page, '/regresion.html?lang=es-PE');
  await expect(page.locator('#verificacion table')).toBeVisible();
  await page.addStyleTag({ content: ESPACIADO_C36 });
  const d = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(d).toBeLessThanOrEqual(0);
  await expect(page.locator('#verificacion .tw[role="region"]')).toHaveAttribute('tabindex', '0');
});
