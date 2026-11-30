# Rendimiento percibido: medición antes y después (Spec W14)

Evidencia de la Spec W14 **G.5.3** (CLS y LCP de laboratorio de todas las páginas, antes y después, mismo equipo y red, 3 repeticiones y mediana), **G.5.2** (desborde a 360, 768 y 1366 px) y **G.7.3** (tabla de mediciones en CSV).

> **PRUEBA_TECNICA_BOT:** estas filas las genera un robot en un navegador. Son mediciones de **laboratorio**: no son datos de campo (CrUX) ni de personas, y no se mide INP, que necesita interacciones reales (G.10.2).

## Método

`tools/medir_web.mjs` replica la auditoría de versiones que hizo el docente en la guía del Lab 14 (repositorio `mbaernestocr-tech/ihc-modelos-conceptuales-lab14`, script `scripts/audit_web_real.py`):

- **LCP y CLS:** se registra un `PerformanceObserver` **antes** de cargar la página. LCP es la última entrada `largest-contentful-paint`. CLS es la suma de las entradas `layout-shift` que no siguen a una acción del usuario.
- **Espera:** 6 s tras el evento `load`.
- **Anchos:** 1366 × 768 y 390 × 844 px. En la medición de escritorio, además, se mide el desborde a 768 y 360 px cambiando el tamaño de la ventana.
- **Objetivos menores de 24 px:** la misma definición del docente. Cuenta los `a[href]`, `button`, `input` y `select` visibles de menos de 24 px de ancho o de alto. Es un conteo bruto e incluye casos que WCAG exceptúa.
- **Otros datos:** manifiesto, service workers registrados, errores JS, recursos fallidos y axe (reglas y nodos con violaciones). axe solo se corre en la primera repetición.
- **Repeticiones:** 3 por página y ancho, cada una en un contexto limpio, sin caché ni datos guardados, en Modo profesor y es-PE por defecto. El resumen usa la **mediana** de CLS, LCP y KB.
- **Equipo y red:** el mismo equipo (Windows 11) y servidor local (`python -m http.server`) para las dos versiones, con Microsoft Edge sin ventana. Chrome no está instalado; Edge usa el mismo motor.
- **Perfil `lento`:** limita la CPU ×4 y la red a 4G con 150 ms de latencia. Sirve para que los saltos que dependen de la velocidad del equipo aparezcan también en una máquina rápida.

```powershell
git worktree add ..\eia-w14-antes w14-antes
node tools/medir_web.mjs --version antes --raiz ..\eia-w14-antes
node tools/medir_web.mjs --version despues --anexar
node tools/medir_web.mjs --fuentes --paginas index --anchos 1366    # diagnóstico: qué elementos se desplazan
```

## Archivos

- [`S14_mediciones_repeticiones_PRUEBA_TECNICA_BOT.csv`](S14_mediciones_repeticiones_PRUEBA_TECNICA_BOT.csv): una fila por versión, perfil, página, ancho y repetición.
- [`S14_mediciones_antes_despues_PRUEBA_TECNICA_BOT.csv`](S14_mediciones_antes_despues_PRUEBA_TECNICA_BOT.csv): el resumen, con la mediana de las 3 repeticiones.

## Antes: commit de partida `5619db6` (etiqueta `w14-antes`)

| Ancho | CLS mediano de las 16 páginas | Páginas con CLS > 0,25 | Páginas con CLS ≤ 0,10 | Desborde |
|---|---|---|---|---|
| 1366 px | **0,684** | 16 de 16 | 0 | 0 px (también a 768 y 360) |
| 390 px | **0,764** | 16 de 16 | 0 | 0 px |

- **Coincide con la auditoría del docente:** él midió en su equipo 0,74 / 0,95, con 16 de 16 páginas por encima de 0,25.
- **Tres peores páginas:** Configuración (1,087 a 390 px), Backtesting (1,000) y Trading (1,000).
- **Objetivos menores de 24 px:** hasta 52 en el Dashboard a 390 px.
- **axe:** una regla con un nodo en Dashboard, Ayuda y Acerca de.
- **LCP:** ≤ 1,3 s en todas las páginas.

**Causas, diagnosticadas con `--fuentes` en el código:**
1. el shell (barra lateral, barra superior y cinta) se construye después de descargar `locales/index.json`, cuando la página ya se pintó;
2. durante la carga, `main.cargando` oculta todo el contenido salvo el título y lo muestra de golpe al terminar;
3. el esqueleto se inserta a los 150 ms y se quita al llegar los datos;
4. la cinta, el aviso de simulación y la franja del recorrido entran dentro del flujo, después de pintar.

## Después

Se completa al cerrar T-121 (estabilidad visual), con el mismo método, equipo y red.
