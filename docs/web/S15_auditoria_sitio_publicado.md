# Auditoría del sitio publicado (Lab 15, T-137)

Prueba automática contra **https://josmart04.github.io/EquipoA_ErnestoInvestingAI/**, la URL que revisa el docente, con su red, su service worker y la hora real.
La evaluación de T-132 y la CI prueban el sitio servido en local; esta auditoría comprueba que lo publicado se comporta
igual. Es una prueba técnica de laboratorio (`PRUEBA_TECNICA_BOT`), no una prueba con personas.

- **Herramienta:** [`tools/evaluacion/auditar_publicado.mjs`](../../tools/evaluacion/auditar_publicado.mjs) (msedge, axe-core 4.14.1).
- **Fecha:** 2026-12-08 18:12:01 a 18:23:58 (UTC); `main` en `b52b2de`.
- **Cobertura:** 19 rutas (18 páginas de la barra lateral y una ruta inexistente que Pages responde con la 404)
  × DataLab y Reales × es-PE, en-US y ar-EG × 1366 px y 390 px = **228 combinaciones**, cada una en un perfil limpio.
- **Datos:** [CSV del barrido](S15_auditoria_sitio_publicado_PRUEBA_TECNICA_BOT.csv), [detalle en JSON](S15_auditoria_sitio_publicado_PRUEBA_TECNICA_BOT.json) y [CSV de rutas](S15_rutas_sitio_publicado_PRUEBA_TECNICA_BOT.csv).

## Barrido

| Comprobación | Combinaciones con problema | Nota |
|---|---|---|
| Estado HTTP distinto del esperado (200; 404 en la ruta inexistente) | Ninguna de 228 |  |
| Errores de JavaScript | Ninguna de 228 |  |
| Errores en la consola | Ninguna de 228 |  |
| Recursos propios fallidos | Ninguna de 228 |  |
| Recursos de la CDN fallidos | Ninguna de 228 |  |
| API de GitHub sin respuesta | 12 de 228 | Mejora progresiva de «Cómo funciona»: si no responde, el módulo enlaza a Actions. 24 consultas con respuesta 403: el límite de consultas sin token por hora |
| Violaciones de axe (WCAG 2.2 A y AA) | Ninguna de 228 |  |
| Desborde horizontal | Ninguna de 228 |  |
| lang o dir distintos del idioma pedido | Ninguna de 228 |  |
| Sin título, o con más o menos de un h1 | Ninguna de 228 |  |
| «Saltar al contenido» no es el primer enlace | Ninguna de 228 |  |

Tiempo hasta la vista lista (mediana de las 228 combinaciones, con la red del equipo que auditó): 1891 ms.
Es una referencia de esta red, no una medición de rendimiento: las de CLS y LCP están en [docs/rendimiento/](../rendimiento/README.md).

## Rutas en el Dashboard publicado

Los casos de la Spec W14 G.5.2 (P04 de la Semana 14), repetidos sobre la URL pública. Activos tomados de `data/`.

| Caso | Qué se espera | Resultado |
|---|---|---|
| `recurso` | Cambiar de activo escribe ?t= y crea historial; el título nombra el activo | Cumple |
| `filtro` | Cambiar el rango escribe ?rango= sin crear historial | Cumple |
| `atras` | Atrás vuelve al activo anterior y lleva el foco al h1 | Cumple |
| `adelante` | Adelante vuelve con el filtro de esa entrada | Cumple |
| `recarga` | Recargar conserva el activo y el filtro | Cumple |
| `enlace_compartido` | El enlace abre la misma vista en un perfil sin nada guardado | Cumple |
| `recurso_inexistente` | ?t= inexistente muestra un aviso con salida y deja un activo válido en la URL | Cumple |
| `ruta_desconocida` | Una ruta inexistente a cualquier profundidad responde 404 con salidas que funcionan | Cumple |
| `modo_real` | ?modo=real activa el Modo real y el parámetro se quita de la URL | Cumple |
| `service_worker` | El service worker se registra y controla la página tras recargar | Cumple |
| `version_publicada` | La versión del service worker publicado es la del repositorio | Cumple |

## Limitaciones

- Un solo navegador (msedge) y una sola red; no reemplaza la prueba en los teléfonos de las personas.
- axe detecta una parte de los problemas de accesibilidad; el resto lo cubre la [evaluación heurística y WCAG](../evaluacion/S15_evaluacion_heuristica_WCAG.md).
- La API pública de GitHub limita las consultas sin autenticar por dirección IP; si se agota, «Cómo funciona» muestra el enlace a Actions.
