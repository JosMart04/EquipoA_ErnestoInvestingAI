# Auditoría del sitio publicado (Lab 15, T-137) · solo `no/existe/ruta.html`

Prueba automática contra **https://josmart04.github.io/EquipoA_ErnestoInvestingAI/**, la URL que revisa el docente, con su red, su service worker y la hora real.
La evaluación de T-132 y la CI prueban el sitio servido en local; esta auditoría comprueba que lo publicado se comporta
igual. Es una prueba técnica de laboratorio (`PRUEBA_TECNICA_BOT`), no una prueba con personas.

- **Herramienta:** [`tools/evaluacion/auditar_publicado.mjs`](../../tools/evaluacion/auditar_publicado.mjs) (msedge, axe-core 4.14.1).
- **Fecha:** 2026-12-08 17:33:25 a 17:33:54 (UTC); `main` en `460f611`.
- **Cobertura:** 1 ruta (una ruta inexistente que Pages responde con la 404)
  × DataLab y Reales × es-PE, en-US y ar-EG × 1366 px y 390 px = **12 combinaciones**, cada una en un perfil limpio.
- **Datos:** [CSV del barrido](S15_auditoria_404_antes_PRUEBA_TECNICA_BOT.csv), [detalle en JSON](S15_auditoria_404_antes_PRUEBA_TECNICA_BOT.json).

## Barrido

| Comprobación | Combinaciones con problema | Nota |
|---|---|---|
| Estado HTTP distinto del esperado (200; 404 en la ruta inexistente) | Ninguna de 12 |  |
| Errores de JavaScript | Ninguna de 12 |  |
| Errores en la consola | Ninguna de 12 |  |
| Recursos propios fallidos | 12 de 12 | 48 peticiones: `no/existe/css/styles.css`, `no/existe/js/lib/i18n-calidad.js`, `no/existe/js/common.js`, `no/existe/js/no-encontrada.js` |
| Recursos de la CDN fallidos | Ninguna de 12 |  |
| API de GitHub sin respuesta | Ninguna de 12 | Mejora progresiva de «Cómo funciona»: si no responde, el módulo enlaza a Actions |
| Violaciones de axe (WCAG 2.2 A y AA) | Ninguna de 12 |  |
| Desborde horizontal | Ninguna de 12 |  |
| lang o dir distintos del idioma pedido | Ninguna de 12 |  |
| Sin título, o con más o menos de un h1 | Ninguna de 12 |  |
| «Saltar al contenido» no es el primer enlace | Ninguna de 12 |  |

Tiempo hasta la vista lista (mediana de las 12 combinaciones, con la red del equipo que auditó): 1744 ms.
Es una referencia de esta red, no una medición de rendimiento: las de CLS y LCP están en [docs/rendimiento/](../rendimiento/README.md).

## Limitaciones

- Un solo navegador (msedge) y una sola red; no reemplaza la prueba en los teléfonos de las personas.
- axe detecta una parte de los problemas de accesibilidad; el resto lo cubre la [evaluación heurística y WCAG](../evaluacion/S15_evaluacion_heuristica_WCAG.md).
- La API pública de GitHub limita las consultas sin autenticar por dirección IP; si se agota, «Cómo funciona» muestra el enlace a Actions.
