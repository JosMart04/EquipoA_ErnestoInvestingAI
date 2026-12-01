import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

// Spec W14 G.5.5 (T-127): PWA. El service worker guarda el cascarón; sin conexión la app abre y dice que los datos
// pueden estar desactualizados, con su fecha de corte. Aquí el service worker se permite (el resto de la suite lo
// bloquea) y la CDN de ECharts se sirve desde node_modules con context.route, que también ve las peticiones del SW.
test.use({ serviceWorkers: 'allow' });
test.beforeEach(({}, info) => { test.skip(!info.project.name.endsWith('-light'), 'Basta con el tema claro'); });

const modulos = fileURLToPath(new URL('../node_modules/', import.meta.url));
async function cdnLocal(context) {
  await context.route('https://cdn.jsdelivr.net/npm/echarts@5.5.1/dist/echarts.min.js', async route => route.fulfill({
    body: await readFile(path.join(modulos, 'echarts/dist/echarts.min.js')), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }
  }));
}
const listo = async page => {
  await expect(page.locator('html')).not.toHaveClass(/carga-inicial/);
  await expect(page.locator('main')).not.toHaveAttribute('aria-busy', 'true');
};

test('El manifiesto es válido y la página lo enlaza', async ({ page }) => {
  await cdnLocal(page.context());
  await page.goto('/index.html');
  const m = await page.evaluate(async () => (await fetch(document.querySelector('link[rel=manifest]').href)).json());
  expect(m.display).toBe('standalone');
  expect(m.icons.some(i => i.purpose === 'maskable')).toBe(true);
});

test('Sin conexión: el cascarón abre, avisa que los datos pueden estar desactualizados y muestra la fecha de corte', async ({ page, context }) => {
  await cdnLocal(context);
  await page.goto('/index.html');
  await listo(page);
  // El service worker se instala y, tras recargar, controla la página
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload();
  await listo(page);
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  // Se espera a que el cascarón termine de guardarse (la instalación precarga páginas, código y datos)
  await expect.poll(() => page.evaluate(async () => {
    const c = await caches.open((await caches.keys()).find(k => k.startsWith('eia-cascaron-')));
    return !!(await c.match('watchlist.html')) && !!(await c.match('data/10_dashboard_mercado.json'));
  }), { timeout: 20000 }).toBe(true);
  await context.setOffline(true);
  await page.goto('/watchlist.html');
  await listo(page);
  await expect(page.locator('h1')).toBeVisible();
  const franja = page.locator('.franja-sin-conexion');
  await expect(franja).toBeVisible();
  await expect(franja).toContainText('Sin conexión');
  await expect(franja).toContainText(/cierre del \d{1,2} de \S+ de \d{4}/);
  // Una página nunca abierta: la 404 del sitio con sus salidas
  await page.goto('/no-existe.html');
  await expect(page.locator('main a[href="index.html"]')).toBeVisible();
  // Al volver la red, la franja desaparece
  await context.setOffline(false);
  await page.goto('/watchlist.html');
  await listo(page);
  await expect(page.locator('.franja-sin-conexion')).toHaveCount(0);
});

test('Configuración ofrece instalar la app (o explica cómo) en la sección «Instalar la app»', async ({ page }) => {
  await cdnLocal(page.context());
  await page.goto('/configuracion.html');
  await listo(page);
  const s = page.locator('#instalar-app');
  await expect(s).toContainText('Compartir');
  await expect(s).toContainText('Instalar');
});
