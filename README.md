<div align="center">

# Ernesto Investing AI

**Sistema web integrado para explorar el mercado, comparar modelos de IA y construir portafolios, con accesibilidad avanzada.**

Proyecto del curso **Interacción Humano-Computador (IHC 2026-II)** · Facultad de Ingeniería de Sistemas e Informática, **UNMSM** · **Equipo A**

[![Sitio en GitHub Pages](https://img.shields.io/badge/demo-GitHub%20Pages-2ea44f?logo=github)](https://josmart04.github.io/EquipoA_ErnestoInvestingAI/)
[![QA](https://github.com/JosMart04/EquipoA_ErnestoInvestingAI/actions/workflows/qa.yml/badge.svg)](https://github.com/JosMart04/EquipoA_ErnestoInvestingAI/actions/workflows/qa.yml)
[![WCAG 2.2 AA](https://img.shields.io/badge/accesibilidad-WCAG%202.2%20AA-005a9c)](#accesibilidad)
[![i18n](https://img.shields.io/badge/idiomas-13-6f42c1)](#idiomas)
[![Licencia](https://img.shields.io/badge/licencia-CC%20BY%204.0-lightgrey)](LICENSE)

**[Abrir el sitio](https://josmart04.github.io/EquipoA_ErnestoInvestingAI/)**

</div>

> [!IMPORTANT]
> Proyecto **educativo**. Los pronósticos, carteras y backtests **no son asesoría de inversión**. El Trading y la liga son **simulados**: no se conectan cuentas ni se ejecutan órdenes reales.

---

## Contenido

- [Acerca del proyecto](#acerca-del-proyecto)
- [Proyecto final (Semana 15)](#proyecto-final-semana-15)
- [Módulos](#módulos)
- [Características](#características)
- [Cómo funciona de punta a punta](#cómo-funciona-de-punta-a-punta)
- [Qué se ejecuta dónde](#qué-se-ejecuta-dónde)
- [Automatización con GitHub Actions](#automatización-con-github-actions)
- [Tecnologías](#tecnologías)
- [Arquitectura](#arquitectura)
- [Empezar](#empezar)
- [Cómo extender el sistema](#cómo-extender-el-sistema)
- [Pruebas y calidad](#pruebas-y-calidad)
- [Datos y procedencia](#datos-y-procedencia)
- [Accesibilidad](#accesibilidad)
- [Idiomas](#idiomas)
- [Limitaciones declaradas](#limitaciones-declaradas)
- [Entregables](#entregables)
- [Créditos y uso de IA](#créditos-y-uso-de-ia)
- [Licencia](#licencia)

## Acerca del proyecto

**Ernesto Investing AI** reúne en un solo sitio web los **9 módulos** del sistema propuesto en el curso. Hay 4 heredados del material base: Dashboard, Watchlist, Trading y Leaderboard. Los otros 5 son nuevos: Clasificación, Regresión, Optimizador, Portafolios y Backtesting. En la Semana 14 se sumó **Recomendaciones**.

Además tiene **8 pantallas de apoyo**: Detalle de activo, Comparador, Historial de órdenes, Perfil, Configuración, Ayuda, Acerca de y **Cómo funciona** (Semana 15). En total son **18 páginas** y una página 404. La barra lateral las agrupa en bloques: Mercado, Vigilancia, Modelos, Recomendaciones, Cartera, Operación y Cuenta. Los bloques vienen de la Spec W13 (G.4), más el de Recomendaciones.

El objetivo de IHC es que una persona sin formación financiera **entienda qué hace cada modelo, qué tan bien lo hace y por qué dice lo que dice**. Por eso cada módulo trae una ficha de la IA, verificaciones visibles y resultados publicados **tal como salen**, aunque sean desfavorables. La accesibilidad cubre teclado, lector de pantalla, sonido, cámara (cabeza o manos), un interruptor y voz.

El sitio funciona con dos fuentes de datos intercambiables:

| Modo | Fuente | Para qué |
|---|---|---|
| **DataLab** (por defecto; antes «Profesor») | Los 13 JSON sintéticos del curso (`data/`), intocables | Cumplir la guía del curso al pie de la letra |
| **Reales · Yahoo** | Precios de Yahoo Finance y modelos entrenados por el equipo (`data_real/`), con 12 cortes mensuales | Ver el mismo sistema con datos y modelos reales, que se actualizan solos cada día hábil |

El selector de la barra superior cambia de modo sin recargar la página. Con `?modo=real` en la URL se abre directamente en Reales · Yahoo. En el código, el valor interno de DataLab sigue siendo `profesor` (`?modo=profesor`).

## Proyecto final (Semana 15)

El Lab 15 pide tres cosas:
- evaluar el sistema con un método del curso;
- mejorarlo con evidencia antes y después;
- extenderlo con un módulo nuevo que primero se diseña como prototipo.

Lo hicimos sobre nuestro propio repositorio, que el docente usó como línea base del curso.

- **Sitio:** <https://josmart04.github.io/EquipoA_ErnestoInvestingAI/> · **Repositorio:** <https://github.com/JosMart04/EquipoA_ErnestoInvestingAI> · **Workflows:** [Actions](https://github.com/JosMart04/EquipoA_ErnestoInvestingAI/actions).
- **Commit de partida:** [`6c74945`](https://github.com/JosMart04/EquipoA_ErnestoInvestingAI/commit/6c74945), con la etiqueta git `w15-antes`. Todo lo posterior es el trabajo del proyecto final y se ve en el historial: un PR por bloque (T-131 a T-137), fusionado solo con QA en verde.
- **Relación con la línea base del curso:** el docente comparte con todo el curso el repositorio `mbaernestocr-tech/w14-investing-ai-linea-base`, que es una copia de nuestro commit `9961b4b` (PR #61). De esa copia adoptamos el nombre **«Modo DataLab»** para el modo de los datos sintéticos (antes «Modo profesor»), en los 13 idiomas (D-30).

| Línea | Qué hicimos | Evidencia |
|---|---|---|
| **A. Evaluar** (T10–T12) | Evaluación heurística (las 10 heurísticas de Nielsen) y WCAG 2.2 AA de todas las páginas, en DataLab y en Reales · Yahoo, en es-PE, en-US y ar-EG, a 1366 y 390 px. Cada hallazgo tiene severidad 0–4, evidencia y corrección. La evaluación la hizo Claude Code, asistida por IA, y así se declara. | [Informe de la evaluación](docs/evaluacion/S15_evaluacion_heuristica_WCAG.md) · [hallazgos (CSV de la plantilla del docente)](docs/evaluacion/S15_hallazgos_evaluacion_IA.csv) · [capturas](docs/evaluacion/capturas/) · [barrido WCAG](docs/evaluacion/datos/) |
| **B. Mejorar** (T09) | Se corrigieron todos los hallazgos. Cada corrección tiene su prueba y su captura antes y después. La métrica de cada hallazgo y el rendimiento de las páginas afectadas se midieron con 3 repeticiones y la mediana. | [Correcciones](docs/evaluacion/S15_evaluacion_heuristica_WCAG.md) · [mediciones](docs/rendimiento/README.md) · [CSV antes/después (plantilla del docente)](docs/rendimiento/S15_mediciones_antes_despues_PRUEBA_TECNICA_BOT.csv) · [CSV por hallazgo](docs/rendimiento/S15_mediciones_hallazgos_PRUEBA_TECNICA_BOT.csv) |
| **C. Extender** (T03–T04, T14) | Módulo nuevo **«Cómo funciona»**: primero el análisis de tareas y un prototipo con cuatro estados; después, la página programada y probada. Explica de dónde salen los datos, qué tan recientes son, qué corre en Python y qué en el navegador, y cuál fue la última ejecución de cada workflow. | [Página](https://josmart04.github.io/EquipoA_ErnestoInvestingAI/como-funciona.html) · [tareas y prototipo](docs/prototipos/S15_como_funciona/README.md) · [`js/como-funciona.js`](js/como-funciona.js) · [pruebas unitarias](tests/unit/como-funciona.test.mjs) y [E2E](tests/e2e/como-funciona.spec.mjs) |

- **Temas del curso T03–T14:** [qué se ve de cada tema en el sitio, dónde está en el código y con qué se comprueba](docs/curso/S15_temas_T03_T14.md).
- **Informe final:** [PDF](docs/informe/S15_EquipoA_Informe_Final.pdf) y [.docx](docs/informe/S15_EquipoA_Informe_Final.docx), con arquitectura, cambios propios, evaluación, mediciones antes y después y la declaración de uso de IA.
- **Entrega:** [los 7 entregables, la autoevaluación con el verificador 15.2 y la rúbrica, y la lista corta W14](docs/entrega/README.md).
- **Videos de exposición (YouTube):** [parte 1](https://youtu.be/qLuWVvirhCY), [parte 2](https://youtu.be/pqJ_A8JQRkQ) y [parte 3](https://youtu.be/tgeDHG-OlbE), con la PPT en [.pdf](docs/entrega/S15_EquipoA_Presentacion.pdf) y [.pptx](docs/entrega/S15_EquipoA_Presentacion.pptx) y el [guion de voz](docs/video/S15_EquipoA_Guion_Voz_Video.pdf). La duración y la resolución de cada video están en la [entrega](docs/entrega/README.md#videos-ppt-y-guion).
- **Sitio publicado y medición final (T-137):** [auditoría de la URL pública](docs/web/S15_auditoria_sitio_publicado.md) en todas las páginas, modos, idiomas y anchos, con las rutas del P04, y [medición final de las 18 páginas](docs/rendimiento/README.md#proyecto-final-semana-15-medición-final-t-137).
- **Vistas listas para presentar:** el estado de cada vista vive en la URL, así que estos enlaces abren exactamente lo que se quiere mostrar.

| Vista | URL |
|---|---|
| Dashboard en DataLab (escenario fijo del curso) | <https://josmart04.github.io/EquipoA_ErnestoInvestingAI/index.html?modo=profesor> |
| Dashboard con datos reales | <https://josmart04.github.io/EquipoA_ErnestoInvestingAI/index.html?modo=real> |
| Detalle de un activo con datos reales | <https://josmart04.github.io/EquipoA_ErnestoInvestingAI/activo.html?modo=real&t=NVDA> |
| Clasificación con datos reales (18 modelos, SUBE o BAJA) | <https://josmart04.github.io/EquipoA_ErnestoInvestingAI/clasificacion.html?modo=real> |
| Regresión a 30 sesiones de un activo | <https://josmart04.github.io/EquipoA_ErnestoInvestingAI/regresion.html?modo=real&t=NVDA> |
| Recomendaciones con datos reales | <https://josmart04.github.io/EquipoA_ErnestoInvestingAI/recomendaciones.html?modo=real> |
| Backtesting del nivel Moderado | <https://josmart04.github.io/EquipoA_ErnestoInvestingAI/backtesting.html?modo=real&nivel=Moderado> |
| Comparador con activos elegidos | <https://josmart04.github.io/EquipoA_ErnestoInvestingAI/comparador.html?activos=NVDA,AAPL> |
| Cómo funciona (módulo nuevo) | <https://josmart04.github.io/EquipoA_ErnestoInvestingAI/como-funciona.html?modo=real> |
| Interfaz en inglés | <https://josmart04.github.io/EquipoA_ErnestoInvestingAI/index.html?lang=en-US> |
| Interfaz en árabe (de derecha a izquierda) | <https://josmart04.github.io/EquipoA_ErnestoInvestingAI/index.html?lang=ar-EG> |
| Ruta inexistente (página 404) | <https://josmart04.github.io/EquipoA_ErnestoInvestingAI/no-existe.html> |

### Antes del proyecto final: versión final (Semana 14)

- **Commit de partida:** [`5619db6`](https://github.com/JosMart04/EquipoA_ErnestoInvestingAI/commit/5619db6), con la etiqueta git `w14-antes`. La Spec W14 (G.3) evalúa al Equipo A desde ese commit, así que todo lo posterior es el aporte de esta semana y se ve en el historial.
- **Línea base de otros equipos:** el docente recomienda este repositorio como línea base del curso. Si lo reutilizas, conserva la licencia [CC BY 4.0](LICENSE) y acredita al Equipo A y al material base del docente.
- **Medición antes y después:** `node tools/medir_web.mjs` replica la auditoría de laboratorio del docente (LCP, CLS, desborde, objetivos menores de 24 px, manifiesto, service worker y axe), con 3 repeticiones y la mediana. Los resultados están en [`docs/rendimiento/`](docs/rendimiento/).
- **Estabilidad visual (T-121):** CLS 0 en las 16 páginas de entonces, a 1366 y 390 px (antes 0,684 / 0,764), y ningún control menor de 24 px.
- **Una web que se comporta como web (T-122):** el activo, el nivel y los filtros de cada vista viven en la URL. Cambiar de recurso crea historial y refinar no lo llena; Atrás, Adelante, recargar, guardar un marcador o compartir el enlace («Copiar enlace») devuelven la misma vista. Una ruta inválida muestra una salida, y `404.html` atiende las rutas desconocidas. El mapa de rutas está en [`docs/web/`](docs/web/).
- **Entregables de la Semana 14 (T-128):** [documento final](docs/informe/S14_EquipoA_Documento_Final.pdf) y [checklist de ajuste final](docs/informe/S14_EquipoA_Checklist_Ajuste_Final.pdf) (.docx y .pdf), [diagramas UML](docs/uml/), [notebook ejecutado](notebooks/S14_EquipoA_rendimiento_antes_despues.ipynb), CSV de [mediciones](docs/rendimiento/) y de [rutas probadas](docs/web/), [declaración de pruebas con personas](docs/pruebas-personas.md) y [declaración de uso de IA](docs/ia/DECLARACION_USO_IA.md). La medición final da CLS 0 y LCP ≤ 2,5 s en las 17 páginas.
- **Video de 3 minutos (G.7, entregable 8):** [carpeta en Google Drive](https://drive.google.com/drive/folders/1lRqhANUvznp3mICN_ExrVjgyMNTeDrbO) con dos versiones de 2:51: [con voz](https://drive.google.com/file/d/1mDSwScJwRRTBg-mJsQdU9VqDvcRd-VOr/view) y [sin voz, con subtítulos](https://drive.google.com/file/d/1qi8CSYVKSwJZmd5FyLoBXKJ80IJvnjF8/view). Muestra la URL como estado, Atrás y Adelante, un acelerador (B, ? y G + letra), derecha a izquierda (árabe y hebreo) y el celular a 390 px. El guion, los subtítulos y la verificación de los entregables están en [`docs/video/`](docs/video/).
- **PWA: web, escritorio y móvil (T-127, bonificación G.5.5):** se instala desde Chrome o Edge (escritorio y Android) o con «Agregar a la pantalla de inicio» en iPhone, y abre en su propia ventana, con accesos directos. `sw.js` guarda el cascarón (páginas, código, idiomas base y datos del Modo DataLab). Sin conexión, la app abre y una franja dice que los datos pueden estar desactualizados, con su fecha de corte. Con conexión siempre se usa la red primero; cuando hay una versión nueva, se ofrece «Actualizar». Para instalarla: el botón **«Instalar app»** de la barra superior (junto a la campana; aparece cuando el navegador lo permite, en Chrome o Edge de escritorio y Android) o **«Instalar la app»** en el menú de la cuenta, que en iPhone y iPad explica cómo agregarla a la pantalla de inicio.
- **Modelo conceptual y glosario (T-126):** diagrama de clases, tabla de objetos, matriz de Norman y glosario de un rótulo por concepto en [`docs/modelo-conceptual/`](docs/modelo-conceptual/). Resuelve el caso del docente: «Regresión 30 días» pasa a «Regresión a 30 sesiones» en los 13 idiomas. El modelo mental se declara «sin evidencia» porque no hubo pruebas con personas ([`docs/pruebas-personas.md`](docs/pruebas-personas.md)).
- **Aceleradores sin secuestrar el navegador (T-125):** atajos de una tecla fuera de los campos de texto (**B** buscador, **?** lista, **A** accesibilidad, **V** voz, **Z** deshacer, **G** y una letra para ir a un módulo), que se apagan en Configuración. Ya no se usan Ctrl+K, la «/» ni Alt+Shift. Las filas de activos tienen un menú contextual (clic derecho, Shift+F10 o el botón «⋯») y la watchlist se ordena arrastrando o con Subir y Bajar.
- **Vigilancia, Operación y Cuenta (T-123):** las alertas se editan en la fila (tipo y umbral, con validación) y quitar un activo, borrar una alerta o una notificación se puede deshacer. «SIMULACIÓN» queda siempre a la vista en Trading, Historial y Leaderboard, y en cada confirmación de orden. Perfil y Configuración muestran **dónde se guardan tus datos** (este navegador, clave `eia_*` y tamaño), con exportar e importar en JSON y borrar por concepto.

## Módulos

| Módulo | Qué hace |
|---|---|
| **Dashboard** | Indicadores del mercado, velas OHLC por periodo o fechas y el universo de 26 activos con filtros. |
| **Watchlist y alertas** | Lista de seguimiento con minigráficos y alertas de precio o variación. |
| **Trading simulado** | Órdenes a mercado con vista previa, validación en línea, posiciones e historial (en el navegador). |
| **Leaderboard** | Liga ficticia con tu posición calculada desde tu cartera de Trading. |
| **Clasificación** | 18 modelos (11 de Machine Learning y 7 de Deep Learning) dicen **SUBE** o **BAJA** a 30 sesiones. Incluye mapa de calor, consenso, métricas y matriz de confusión. |
| **Regresión a 30 sesiones** | Pronóstico de precio con mediana, banda p10–p90 y cono de volatilidad. Se verifica el último precio contra el retorno proyectado. |
| **Recomendaciones** | Una sugerencia educativa por activo: gana la dirección que sostengan 2 de 3 señales (consenso de los clasificadores, mediana de la regresión frente al precio y tendencia del último mes), siempre **SUBE ▲** o **BAJA ▼**, con su fuerza, las señales en contra y un aviso si el activo no encaja con tu perfil de riesgo. Aceptar la suma a la watchlist y la lleva a Trading; descartar se puede deshacer. |
| **Optimizador** | Frontera de Markowitz y frentes NSGA-II y NSGA-III (con CVaR), composición de cada cartera y paso a Trading. |
| **Portafolios** | Tres niveles de riesgo con la razón de cada activo. Se pueden excluir activos y llevar la cartera a Trading. |
| **Backtesting** | Curvas de capital y caídas de las carteras frente a SPY, QQQ, EPU y 1/N, con línea de tiempo de rebalanceos e interpretación generada a partir de las cifras. |

### Pantallas de apoyo

| Pantalla | Bloque | Qué hace |
|---|---|---|
| **Detalle de activo** | Mercado | Precio, variación y KPI de un activo. Incluye velas con volumen, qué dicen los modelos (consenso SUBE/BAJA y banda de regresión), los activos más y menos correlacionados y acciones: watchlist, alerta, operar y comparar. |
| **Comparador** | Mercado | Hasta 5 activos en base 100 por periodo, con retorno, volatilidad, beta y correlación por pares. La selección queda en la URL. |
| **Historial de órdenes** | Vigilancia | Órdenes simuladas con filtros, resumen, hora en tu zona y exportación a CSV. |
| **Perfil** | Cuenta | Alias local, actividad y un **perfil de riesgo orientativo** que sugiere un nivel de Portafolios. Permite borrar los datos locales. |
| **Configuración** | Cuenta | Idioma, zona horaria, formatos, convención de color y auditoría i18n. |
| **Ayuda** | Cuenta | Primeros pasos, qué hay en cada página, atajos, comandos de voz, glosario y preguntas frecuentes, con un buscador. |
| **Acerca de** | Cuenta | Qué es real y qué es sintético, fecha de corte, modelos, uso de IA declarado y tecnologías con su licencia. |
| **Cómo funciona** | Cuenta | El recorrido de los datos (Actions calcula, Pages publica, el navegador lee los JSON), qué tan recientes son en cada modo, qué corre en Python y qué en el navegador, los cortes mensuales y la última ejecución de cada workflow. Lo lee todo de los JSON. |

Capturas antes y después de la interfaz en [docs/capturas/ui/](docs/capturas/ui/README.md).

## Características

- **Ninguna cifra escrita a mano:** todo se lee de los JSON o se deriva y se declara ([contrato de datos](docs/CONTRATO_DATOS.md)).
- **Solo dos clases:** SUBE ▲ o BAJA ▼, siempre con palabra y símbolo, nunca solo con color.
- **13 idiomas**, incluidos dos de derecha a izquierda (árabe y hebreo), sin recargar la página. Usa formatos, plurales y orden de `Intl`, la hora de cierre en tu zona horaria y pseudolocalización ([ver Idiomas](#idiomas)).
- **Interfaz de plataforma real:**
  - barra lateral por bloques, plegable, que en el celular se vuelve cajón;
  - buscador global (tecla **B**);
  - estado del mercado de Nueva York y cinta de cotizaciones pausable;
  - centro de notificaciones (alertas disparadas y órdenes);
  - **confirmación antes de cada orden**;
  - estados de carga, vacío y error;
  - recorrido guiado opcional.
- **Temas claro y oscuro** (también en los gráficos), alto contraste y diseño adaptable hasta 375 px.
- **Recálculo en el navegador** en Reales · Yahoo: el backtesting y las fronteras se recalculan en Web Workers con otro periodo o ventana.
- **Cortes históricos:** se puede ver cómo estaban los modelos al cierre de cada uno de los últimos 12 meses.
- **Estado compartido** entre módulos: la watchlist, la cartera elegida, «Llevar a Trading» y las migas de pan.
- **Sin compilación:** HTML, CSS y JavaScript puros. El sitio se sirve tal cual desde GitHub Pages.

## Cómo funciona de punta a punta

No hay un servidor propio ni una base de datos. Python corre en GitHub Actions y deja su resultado en JSON dentro del repositorio; GitHub Pages publica esos archivos tal cual, y el navegador los lee y los dibuja. La página [Cómo funciona](https://josmart04.github.io/EquipoA_ErnestoInvestingAI/como-funciona.html) muestra este recorrido con los datos del momento.

```mermaid
flowchart LR
    Y[Yahoo Finance] -->|yfinance| P
    subgraph A[GitHub Actions · Python 3.12]
        P[pipeline/: descarga, variables, modelos, carteras y backtesting] --> V[tools/validar_contrato.py]
    end
    V -->|commit solo de data_real/| R[(Repositorio, rama main)]
    D[data/: escenario DataLab, fijo] --> R
    R --> G[GitHub Pages: sirve los archivos tal cual]
    G --> N[Navegador: lee los JSON, dibuja y simula]
```

1. **Generar.** Cada día hábil, después del cierre de Nueva York, el workflow «Actualizar datos reales» ejecuta `python -m pipeline.ejecutar`. Descarga los precios con yfinance, arma las variables, entrena los clasificadores y los regresores, optimiza las carteras y hace el backtesting. Todo se escribe primero en una carpeta temporal.
2. **Validar.** `tools/validar_contrato.py` revisa los 13 JSON contra el [contrato de datos](docs/CONTRATO_DATOS.md): estructura, nombres, coherencia y que la prueba no use datos del futuro. Si algo falla, no se publica nada y se conserva la publicación anterior.
3. **Publicar.** El workflow hace commit **solo** de `data_real/` en `main` y pide a GitHub Pages que reconstruya el sitio.
4. **Leer.** El navegador abre las páginas estáticas, lee los JSON del modo elegido y los dibuja. Las órdenes, la watchlist y las alertas son simuladas y se guardan solo en ese navegador.

En DataLab, el paso 1 no existe: los 13 JSON de `data/` son el escenario fijo del curso y no se modifican. Lo que sí corre en cada cambio es QA, que los valida.

## Qué se ejecuta dónde

| Tarea | Dónde | Con qué |
|---|---|---|
| Descargar los precios | Python, en GitHub Actions | yfinance y exchange-calendars (sesiones de la bolsa de Nueva York) |
| Entrenar y evaluar los modelos | Python, en GitHub Actions | scikit-learn, XGBoost, LightGBM y PyTorch (CPU) |
| Optimizar las carteras y hacer el backtesting | Python, en GitHub Actions | cvxpy y pymoo |
| Validar el contrato de datos | Python, en GitHub Actions (y en QA) | `tools/validar_contrato.py` |
| Dibujar gráficos y tablas | JavaScript, en el navegador | Apache ECharts |
| Simular órdenes, watchlist y alertas | JavaScript, en el navegador | almacenamiento local del navegador (`localStorage`) |
| Recalcular carteras y backtesting con otro periodo (Reales · Yahoo) | JavaScript, en el navegador | Web Workers con algoritmos propios (`js/lib/`) |

- **El navegador no entrena ni ejecuta modelos de IA:** lee sus resultados ya calculados (probabilidades, pronósticos y métricas).
- **Lo que se publica** son los JSON de `data_real/` (versionados en el repositorio), con los precios por activo en `data_real/precios/` y los 12 cortes mensuales en `data_real/cortes/`. Los resultados intermedios del entrenamiento quedan en la caché de Actions (`pipeline/.cache`), fuera del repositorio.
- **Las versiones** de cada biblioteca de Python que usó la última ejecución quedan en `data_real/meta.json`. La página Cómo funciona las muestra.

## Automatización con GitHub Actions

Hay dos workflows en [`.github/workflows/`](.github/workflows/).

### QA ([`qa.yml`](.github/workflows/qa.yml))

- **Evento:** cada `pull_request` y cada `push` a `main`, y también a mano (`workflow_dispatch`). Si llega un cambio nuevo a la misma rama, la ejecución anterior se cancela (`concurrency`).
- **Permisos:** `contents: read`. Solo lee el repositorio.
- **Trabajos**, que corren en paralelo en `ubuntu-latest`:
  - `pruebas` (15 min como máximo): instala Node 22 y Python 3.12 con las dependencias de `pipeline/`. Después corre las pruebas unitarias del sitio (`node --test`), las de datos (`tests/datos/`), el validador del contrato en los dos modos y las del pipeline (`pipeline/tests/`).
  - `secretos` (10 min): Gitleaks revisa todo el historial en busca de claves o tokens.
  - `e2e` (30 min): Playwright con Chromium recorre el sitio con axe en los dos temas, los dos modos y los dos anchos. El informe queda como artefacto por 7 días.
- **Regla del equipo:** un PR solo se fusiona con los tres trabajos en verde.

### Actualizar datos reales ([`actualizar-datos.yml`](.github/workflows/actualizar-datos.yml))

- **Evento:** `schedule` de lunes a viernes a las 22:15 UTC (17:15 en Lima), en modo `diario`, y los domingos a las 06:00 UTC (01:00 en Lima), en modo `cortes`. También se puede correr a mano (**Run workflow**) eligiendo el modo.
  - Solo corre en `main`.
  - `concurrency` impide dos publicaciones a la vez.
- **Permisos:** el workflow parte de `contents: read`. Solo el trabajo `generar` pide `contents: write`, para el commit de `data_real/`, y `pages: write`, para reconstruir Pages.
- **Pasos** (240 min como máximo):
  1. Instala Python 3.12, primero PyTorch para CPU y luego `pipeline/requirements.txt`.
  2. Restaura la caché del pipeline.
  3. Genera los datos con `python -m pipeline.ejecutar --modo …`.
  4. Los valida con `tools/validar_contrato.py data_real --modo real`.
  5. Guarda el resultado validado como artefacto por 7 días.
  6. Hace commit solo si cambió algo, y falla si el cambio toca un archivo fuera de `data_real/`.
  7. Pide a la API de GitHub que reconstruya Pages.
- **Modos:**
  - `diario` y `cortes` actualizan el último cierre, reutilizan los cortes mensuales ya publicados y entrenan solo el que falte: al empezar un mes, uno.
  - `completo` vuelve a entrenar los doce cortes. Tarda más de cuatro horas, así que solo se corre a mano (D-29).
- **Si algo falla**, la validación detiene la publicación y el sitio sigue con los últimos datos validados. La interfaz marca los datos como desactualizados cuando pasan varios días hábiles sin actualización.
- **Nota:** en un repositorio público, GitHub pausa los workflows programados después de 60 días sin actividad. Se reactivan desde la pestaña Actions.

## Tecnologías

### Lenguajes

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![Python](https://img.shields.io/badge/Python%203.12-3776AB?logo=python&logoColor=white)

| Capa | Tecnologías |
|---|---|
| **Sitio web** | HTML5, CSS3 (una sola hoja con variables de tema), JavaScript sin frameworks ni compilación (scripts clásicos) |
| **Visualización** | [Apache ECharts](https://echarts.apache.org/) 5.5.1 (por CDN): velas, líneas, dispersión, mapas de color y gráficos conectados |
| **Visión por computadora** | [MediaPipe Tasks Vision](https://ai.google.dev/edge/mediapipe/solutions/vision) 1.2.3 (Face Landmarker y Hand Landmarker), cargado solo al activar la cámara |
| **APIs del navegador** | Web Speech API (reconocimiento y síntesis de voz), Web Audio API (sonificación), Web Workers (recálculo), `Intl` (i18n), `getUserMedia`, `localStorage` y `sessionStorage` |
| **Algoritmos propios (JS)** | Markowitz (KKT exacto), NSGA-II y NSGA-III, backtesting walk-forward, estadística (Ledoit-Wolf, métricas), símplex, filtro One Euro |
| **Datos y modelos (Python)** | yfinance 1.8.0, NumPy 2.5.5, pandas 3.1.1, SciPy 1.18.0, scikit-learn 1.9.1, XGBoost 3.4.0, LightGBM 4.7.0, PyTorch 2.15.0 (CPU), cvxpy 1.9.3, pymoo 0.6.2, exchange-calendars 4.13.3 |
| **Pruebas** | `node:test` (Node.js 22), Playwright 1.65.1, axe-core 4.14.0, `unittest` de Python |
| **CI/CD** | GitHub Actions (pruebas, Gitleaks, E2E y actualización diaria de datos) y GitHub Pages |
| **Diseño** | Figma y Figma Make. El export (`figma-src/`: React, TypeScript, Vite, Tailwind CSS y Recharts) se conserva **sin editar**, como referencia de diseño |

## Arquitectura

```text
├── index.html … como-funciona.html 18 páginas: 10 módulos y 8 de apoyo (contenedores vacíos + data-i18n)
├── 404.html                        salida para las rutas que no existen
├── manifest.webmanifest, sw.js     PWA: instalación y cascarón sin conexión
├── assets/                         iconos propios (sprite SVG) e iconos de la app
├── css/styles.css                  única hoja de estilos (temas, alto contraste, componentes)
├── js/
│   ├── common.js                   núcleo EIA: datos, modos, rutas, i18n, formatos, componentes, ciclo de vida
│   ├── <módulo>.js                 modelo de vista puro (probado en Node) + pintado
│   ├── lib/                        algoritmos puros: markowitz, nsga2, nsga3, backtest, estadística, señales…
│   ├── workers/                    recálculo fuera del hilo de la interfaz (Reales · Yahoo)
│   └── a11y/                       panel, bus de entrada, puntero, cámara, cabeza, manos, barrido, voz, sonido
├── locales/                        textos visibles: un JSON por idioma + index.json (manifiesto)
├── data/                           13 JSON del escenario DataLab (no se modifican)
├── data_real/                      mismo esquema con datos reales + cortes/ + precios/ + meta.json
├── pipeline/                       descarga, entrenamiento de modelos, optimización y backtesting (Python)
├── requirements.txt                dependencias de Python (apunta a pipeline/requirements.txt)
├── .github/workflows/              qa.yml (pruebas en cada cambio) y actualizar-datos.yml (datos reales)
├── tests/                          unit/ (Node), e2e/ y a11y/ (Playwright + axe), datos/ (Python)
├── tools/
│   ├── validar_contrato.py         validación del contrato de datos en ambos modos
│   ├── medir_web.mjs               medición de laboratorio antes y después (LCP, CLS, axe, objetivos de 24 px)
│   ├── evaluacion/                 barrido WCAG, capturas, métricas y auditoría del sitio publicado (proyecto final)
│   ├── i18n/                       medición A/B, revisión de completitud, armado de diccionarios y hreflang
│   └── informe/                    generación de los informes (.docx y .pdf) desde los datos
├── notebooks/                      análisis de las mediciones (Jupyter, ejecutado)
├── figma-src/                      export de Figma Make, sin editar
└── docs/
    ├── CONTRATO_DATOS.md           esquema de los 13 JSON
    ├── evaluacion/                 evaluación heurística y WCAG (W15), hallazgos y capturas
    ├── prototipos/                 análisis de tareas y prototipo del módulo nuevo (W15)
    ├── curso/                      temas T03–T14 con su evidencia (W15)
    ├── rendimiento/, web/          mediciones antes y después, rutas probadas
    ├── modelo-conceptual/, uml/    modelo conceptual, glosario, Norman y diagramas UML
    ├── i18n/, guia-usuario/        internacionalización y guías de uso y de accesibilidad
    ├── informe/, video/            informes, checklist y video de cada entrega
    └── ia/                         coordinación, decisiones, bitácora, prompts y declaración de uso de IA
```

Cada módulo sigue el mismo patrón: `EIA.modulo({ id, cargar, pintar })`. Las funciones de «modelo de vista» son puras y tienen pruebas; el pintado vuelve a ejecutarse al cambiar de idioma, modo, tema o corte sin recargar la página. Todas las modalidades de accesibilidad emiten los mismos comandos semánticos a un bus común.

## Empezar

**Requisitos:** un navegador moderno (Chrome o Edge para la voz) y, para servirlo en local, Python 3 o cualquier servidor estático.

```bash
git clone https://github.com/JosMart04/EquipoA_ErnestoInvestingAI.git
cd EquipoA_ErnestoInvestingAI
python -m http.server 8000
```

Abre <http://127.0.0.1:8000>. La cámara y la voz necesitan `localhost` o HTTPS.

Parámetros útiles en la URL: `?modo=real`, `?lang=en-US` (o cualquiera de los 13 idiomas, por ejemplo `?lang=ar-EG`), `?t=NVDA` (activo), `?nivel=Moderado` (Portafolios y Backtesting) y `?activos=NVDA,AAPL` (Comparador).

### Regenerar los datos reales (opcional)

```bash
python -m venv .venv
.venv/Scripts/python -m pip install torch==2.15.0 --index-url https://download.pytorch.org/whl/cpu
.venv/Scripts/python -m pip install -r requirements.txt
.venv/Scripts/python -m pipeline.ejecutar --salida data_real --modo diario
.venv/Scripts/python tools/validar_contrato.py data_real --modo real
```

El [`requirements.txt`](requirements.txt) de la raíz apunta a `pipeline/requirements.txt`, con las mismas versiones que instala GitHub Actions. El entrenamiento corre en CPU. `diario` reutiliza los cortes mensuales publicados; `completo` los vuelve a entrenar todos y tarda horas. Los detalles (embargo de 30 sesiones, prueba externa de 252 fechas, hiperparámetros y limitaciones) están en [pipeline/README.md](pipeline/README.md).

### Tu propia copia, desplegada y actualizada

1. Haz un fork, o clona el repositorio y súbelo a un repositorio público de tu cuenta.
2. **Pages:** Settings → Pages → *Deploy from a branch* → `main` / `(root)`.
3. **Actions:** en un fork vienen desactivadas. Actívalas y, en Settings → Actions → General → *Workflow permissions*, elige *Read and write permissions*. El workflow de datos necesita escribir para hacer el commit de `data_real/`.
4. **Primera actualización:** Actions → «Actualizar datos reales» → *Run workflow*, modo `diario`.
5. **URL:** el sitio queda en `https://<usuario>.github.io/<repositorio>/`. Cambia las URL de este README por las tuyas, y la constante `EIA.REPO` de `js/common.js`, que usan Acerca de y Cómo funciona.
6. Conserva la licencia [CC BY 4.0](LICENSE) y acredita al Equipo A y al material base del docente.

## Cómo extender el sistema

La receta para agregar un módulo o una pantalla. El ejemplo más reciente es **Cómo funciona** (T-134): [`como-funciona.html`](como-funciona.html), [`js/como-funciona.js`](js/como-funciona.js) y sus pruebas.

1. **Datos:** si el módulo necesita datos nuevos, se generan en `pipeline/` y su esquema se agrega a [`docs/CONTRATO_DATOS.md`](docs/CONTRATO_DATOS.md) y al validador. Si solo lee los JSON existentes, no hace falta tocar nada (es el caso de Cómo funciona).
2. **Prototipo antes del código:** se escriben las tareas del usuario y un prototipo con sus estados de carga, vacío y error. Ver [`docs/prototipos/`](docs/prototipos/).
3. **Página:** se copia el patrón de `clasificacion.html`:
   - el núcleo `js/common.js` al inicio del `<body>`;
   - el hueco del aviso;
   - contenedores vacíos con su alto reservado;
   - textos con `data-i18n`;
   - `hreflang` de los 13 idiomas.
4. **Lógica:** con el patrón de `js/clasificacion.js`. Primero un modelo de vista puro, exportado para las pruebas; después el pintado y `EIA.modulo({ id, cargar, pintar })`. Ninguna cifra se escribe a mano: todo se lee de los JSON.
5. **Registro:**
   - `NAVEGACION` en `js/common.js`, con la página, la clave del rótulo, el id y el ícono;
   - la página y el script en las listas de `sw.js`, subiendo su `VERSION`;
   - el módulo en la gramática de voz (`js/a11y/voz.js`).
6. **Textos:** las claves en `locales/es-PE.json` y `en-US.json`, y en los otros 11 idiomas con `tools/i18n/fusionar.mjs`.
7. **Pruebas:**
   - `tests/unit/<módulo>.test.mjs` para el modelo de vista;
   - la página en `PAGINAS_SITIO` (`tests/unit/_util.mjs`) y en `paginasSoporte` (`tests/e2e/soporte.mjs`), para que pase por axe;
   - una E2E en `tests/e2e/`.

   Si falta algún registro, fallan las pruebas de PWA, idiomas o páginas. Así está pensado.

## Pruebas y calidad

```bash
node --test "tests/unit/*.test.mjs"          # pruebas unitarias del sitio
npm ci --prefix tests --ignore-scripts
npx --prefix tests playwright install chromium
npm --prefix tests run test:e2e              # E2E y axe en ambos temas, modos y anchos
python tools/validar_contrato.py data --modo profesor
```

Al 10-dic-2026 hay:
- **373 pruebas unitarias** de JavaScript, que también validan los 13 diccionarios;
- **37 de Python** (`tests/datos/` y `pipeline/tests/`);
- la suite de navegador: Playwright + axe sin violaciones *serious* o *critical* en las 18 páginas, en ambos temas, modos y anchos.

Para correr la E2E en local con Chrome o Edge ya instalados, sin descargar Chromium, se define `E2E_CHROME_PATH` con la ruta del ejecutable.
- Cada PR pasa por GitHub Actions: pruebas, escaneo de secretos con Gitleaks y la suite E2E. Solo se fusiona con todo en verde (ver [Automatización con GitHub Actions](#automatización-con-github-actions)).
- La [auditoría P08](docs/informe/auditoria_P08.md) revisa el sistema completo de forma independiente, y la [evaluación del proyecto final](docs/evaluacion/S15_evaluacion_heuristica_WCAG.md) lo vuelve a evaluar con método y severidad.

## Datos y procedencia

- **Modo DataLab (`data/`):** historia y resultados **sintéticos** del curso, al cierre del 11-nov-2026. No se modifican ni se «corrigen». Por ejemplo, en Backtesting las tres carteras pierden frente a SPY y se explica por qué.
- **Reales · Yahoo (`data_real/`):** precios ajustados de **Yahoo Finance, obtenidos con yfinance** (proyecto no afiliado a Yahoo), con fines educativos. Pueden tener retrasos o errores. Los modelos los entrena el equipo con una prueba temporal externa y embargo. La fecha de corte y la procedencia están en `meta.json`.
- **Actualización automática:** un flujo de GitHub Actions actualiza los datos reales de lunes a viernes a las 22:15 UTC y los cortes cada domingo.
- **Limitaciones declaradas:** la historia ajustada puede revisarse después de un corte, el universo fijo introduce sesgo de supervivencia y los modelos predicen poco (se muestra con honestidad en cada ficha).

## Accesibilidad

El sitio apunta a **WCAG 2.2 AA**. Hay un **Centro de accesibilidad** en la barra superior (tecla **A**):

| Modalidad | Cómo |
|---|---|
| Teclado y lector de pantalla | Todo se opera con teclado, foco visible, «Saltar al contenido», regiones vivas y tabla alternativa en cada gráfico |
| Lectura y sonido | Resumen automático de cada gráfico, «Leer en voz alta» y exploración punto a punto con ←/→ y un tono por valor |
| Preferencias visuales | Tamaño de texto, alto contraste, reducir movimiento, espaciado, subrayar enlaces, tramas en gráficos, fuente legible y cursor grande |
| Cabeza | Puntero con la orientación de la cabeza (MediaPipe), calibración de 5 puntos y clic por permanencia, parpadeo largo o boca |
| Manos | Puntero con la mano, pellizco para hacer clic, puño para pausar y «V» con dos dedos para desplazar |
| Un interruptor | Barrido por grupos y elementos con Espacio o Enter |
| Voz | «Ir a clasificación», «activo Apple», «tema oscuro», «clic en…», con gramática propia en 12 idiomas; el quechua reconoce en español (tecla **V**) |

La cámara y la voz piden consentimiento. La imagen de la cámara se procesa **solo en el navegador**. Para entender la voz, Chrome y Edge envían el audio a su propio servicio de reconocimiento.

La guía paso a paso para usuarios está en [docs/guia-usuario/accesibilidad.md](docs/guia-usuario/accesibilidad.md).

## Idiomas

El sitio está internacionalizado (Lab 13 y Spec W13, G.5). Abre siempre en **español de Perú**; el idioma se cambia en la barra superior (por endónimo, sin banderas), en **⚙ Configuración** o con `?lang=<etiqueta>`.

| Idioma | Escritura | Dirección | Estado |
|---|---|---|---|
| Español (Perú) · `es-PE` | latina | izquierda a derecha | fuente |
| English (United States) · `en-US` | latina | izquierda a derecha | completo |
| العربية (مصر) · `ar-EG` | árabe | **derecha a izquierda** | borrador |
| עברית (ישראל) · `he-IL` | hebrea | **derecha a izquierda** | borrador |
| 日本語（日本） · `ja-JP` | kanji y kana | izquierda a derecha | borrador |
| 中文（中国） · `zh-CN` | han simplificado | izquierda a derecha | borrador |
| 한국어(대한민국) · `ko-KR` | hangul | izquierda a derecha | borrador |
| हिन्दी (भारत) · `hi-IN` | devanagari | izquierda a derecha | borrador |
| Русский (Россия) · `ru-RU` | cirílica | izquierda a derecha | borrador |
| Português (Brasil) · `pt-BR` | latina | izquierda a derecha | borrador |
| Français (France) · `fr-FR` | latina | izquierda a derecha | borrador |
| Deutsch (Deutschland) · `de-DE` | latina | izquierda a derecha | borrador |
| Runasimi (Perú) · `qu-PE` | latina | izquierda a derecha | borrador parcial (el resto, en español) |

- **Recursos:** un JSON por idioma en [`locales/`](locales/) y un manifiesto (`locales/index.json`). Agregar un idioma no requiere tocar código.
- **`Intl`:** números, porcentajes, fechas y horas, tiempo relativo, listas, plurales CLDR, orden alfabético (`Collator`) y nombres de idiomas. Los montos siguen en **USD**: el idioma cambia el formato, no la divisa.
- **RTL:** `lang` y `dir` en `<html>`, CSS lógico, gráficos espejados y flechas del teclado invertidas.
- **Zona horaria:** el cierre de las 16:00 de Nueva York se muestra en la zona que elijas.
- **Adaptación cultural:** en japonés, chino y coreano, el rojo indica alza (configurable). ▲ ▼ acompañan siempre al color.
- **Calidad:**
  - pseudolocalización `qps-ploc` / `qps-plocm`;
  - auditoría de truncados y desbordes en Configuración;
  - medición antes y después en [`docs/i18n/`](docs/i18n/README.md);
  - `hreflang` en cada página.
- **Borradores:** las traducciones distintas de es-PE y en-US se generaron con IA y **no las ha revisado ningún hablante**. El sitio lo indica en cada idioma.

Más detalle en la [guía técnica](docs/i18n/guia_tecnica.md) y el [glosario](docs/i18n/glosario.md).

## Limitaciones declaradas

- **Es educativo:** no es asesoría de inversión. El Trading y la liga son simulados.
- **Datos de DataLab:** son sintéticos. Los modelos de ese escenario no se entrenaron y sus frentes evolutivos derivan de la curva de Markowitz; la interfaz lo declara.
- **Datos reales:**
  - vienen de Yahoo Finance mediante yfinance, que no está afiliado a Yahoo, y pueden tener retrasos o errores;
  - la historia ajustada puede revisarse después de un corte;
  - el universo fijo de activos introduce sesgo de supervivencia;
  - los modelos predicen poco, y cada ficha lo muestra con su métrica frente a una referencia simple.
- **Sin personas:**
  - no hubo pruebas con usuarios;
  - el modelo mental de cada concepto figura «sin evidencia» ([`docs/pruebas-personas.md`](docs/pruebas-personas.md));
  - la evaluación del proyecto final se hizo con asistencia de IA, no con personas;
  - lo que solo se puede confirmar con personas, o en Safari, Firefox y lectores de pantalla reales, figura como pendiente o «No verificable».
- **Traducciones:** las de idiomas distintos de es-PE y en-US son borradores generados con IA, sin revisión de hablantes.
- **Mediciones:** son de laboratorio, con 3 repeticiones en un equipo. No son datos de campo y no miden INP. Las filas se rotulan `PRUEBA_TECNICA_BOT`.
- **Estado de los workflows en Cómo funciona:** se consulta a la API pública de GitHub sin token, que admite 60 consultas por hora por dirección IP. Si no responde, la página lo dice y enlaza a Actions.

## Entregables

| Entregable | Dónde |
|---|---|
| Proyecto final (Semana 15): informe final | [PDF](docs/informe/S15_EquipoA_Informe_Final.pdf) · editable en [.docx](docs/informe/S15_EquipoA_Informe_Final.docx) |
| Proyecto final: entregables y autoevaluación | [docs/entrega/](docs/entrega/README.md) |
| Proyecto final: videos de exposición, PPT y guion | YouTube: [parte 1](https://youtu.be/qLuWVvirhCY), [parte 2](https://youtu.be/pqJ_A8JQRkQ) y [parte 3](https://youtu.be/tgeDHG-OlbE) · PPT en [.pdf](docs/entrega/S15_EquipoA_Presentacion.pdf) y [.pptx](docs/entrega/S15_EquipoA_Presentacion.pptx) · [guion de voz](docs/video/S15_EquipoA_Guion_Voz_Video.pdf) |
| Proyecto final: evaluación heurística y WCAG, hallazgos y correcciones | [docs/evaluacion/](docs/evaluacion/S15_evaluacion_heuristica_WCAG.md) · [CSV de hallazgos](docs/evaluacion/S15_hallazgos_evaluacion_IA.csv) |
| Proyecto final: mediciones antes y después | [docs/rendimiento/](docs/rendimiento/README.md) · [CSV en el formato de la plantilla del docente](docs/rendimiento/S15_mediciones_antes_despues_PRUEBA_TECNICA_BOT.csv) |
| Proyecto final: auditoría del sitio publicado y medición final | [docs/web/S15_auditoria_sitio_publicado.md](docs/web/S15_auditoria_sitio_publicado.md) · [medición final](docs/rendimiento/README.md#proyecto-final-semana-15-medición-final-t-137) |
| Proyecto final: análisis de tareas y prototipo del módulo nuevo | [docs/prototipos/S15_como_funciona/](docs/prototipos/S15_como_funciona/README.md) |
| Proyecto final: temas del curso T03–T14 con su evidencia | [docs/curso/S15_temas_T03_T14.md](docs/curso/S15_temas_T03_T14.md) |
| Informe (PDF, 10 páginas con carátula) | [docs/informe/S13_EquipoA_Informe.pdf](docs/informe/S13_EquipoA_Informe.pdf) · editable en [.docx](docs/informe/S13_EquipoA_Informe.docx) |
| Video de 3 minutos (Semana 14) | [Google Drive](https://drive.google.com/drive/folders/1lRqhANUvznp3mICN_ExrVjgyMNTeDrbO): con voz y sin voz (con subtítulos) · guion en [docs/video/](docs/video/) |
| Prompts literales usados | [PROMPTS_USADOS.md](PROMPTS_USADOS.md) |
| Guía de uso del sistema | [docs/guia-usuario/uso.md](docs/guia-usuario/uso.md) |
| Guía de accesibilidad para usuarios | [docs/guia-usuario/accesibilidad.md](docs/guia-usuario/accesibilidad.md) |
| Interfaz (iteración 2): capturas antes y después | [docs/capturas/ui/](docs/capturas/ui/README.md) |
| Auditoría P08 | [docs/informe/auditoria_P08.md](docs/informe/auditoria_P08.md) |
| Diseño en Figma Make | [archivo](https://www.figma.com/make/BWA9B3JoRbAWZiVoPSyoBO) · [prototipo navegable](https://misty-umber-07813177.figma.site/) · export sin editar en [`figma-src/`](figma-src/) |
| Capturas del sitio y de Figma | [docs/capturas/](docs/capturas/) |
| Internacionalización (Lab 13): medición antes y después, guía técnica y glosario | [docs/i18n/](docs/i18n/README.md) · capturas en [docs/capturas/i18n/](docs/capturas/i18n/) |

Los informes se regeneran con los scripts de [`tools/informe/`](tools/informe/): las cifras se leen de los JSON, los CSV, los workflows y git, no se escriben a mano. El del proyecto final:

```powershell
python tools/evaluacion/resumen_mediciones_s15.py     # medianas antes/después (solo biblioteca estándar)
python tools/informe/figuras_s15.py                   # figura de LCP (requiere matplotlib)
node tools/evaluacion/capturas_s15.mjs --vistas       # capturas de «Cómo funciona» y su prototipo
$env:NODE_PATH = "<carpeta con el paquete docx>\node_modules"; node tools/informe/generar_informe_s15.cjs cuerpo.docx
powershell -File tools/informe/unir_final.ps1 -Cuerpo cuerpo.docx -Titulo "Informe final del proyecto" -Semana 15 -Salida docs/informe/S15_EquipoA_Informe_Final
```

## Créditos y uso de IA

- **Material base y datos sintéticos:** Ernesto D. Cancho-Rodríguez (FISI-UNMSM), bajo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- **Equipo A, IHC 2026-II:** diseño en Figma, dirección del proyecto y pruebas con usuarios.
- **Asistencia de IA declarada:**
  - El código y los textos se desarrollaron con asistencia de IA (Claude Code y Codex). Todo se ejecutó, verificó y revisó antes de integrarse.
  - Cada commit asistido lleva coautoría, y los prompts literales están en [`PROMPTS_USADOS.md`](PROMPTS_USADOS.md) (por herramienta, en [`docs/ia/prompts/`](docs/ia/prompts/)).
  - En el proyecto final, la evaluación, el prototipo del módulo nuevo y su código se hicieron con Claude Code, y así se declaran en cada documento y en la [declaración de uso de IA](docs/ia/DECLARACION_USO_IA.md).
  - La PPT, el guion y los videos de exposición los preparó el equipo. Según el guion, cada integrante grabó su propia voz, y las imágenes del sitio, del código y de GitHub se montaron en la edición.

## Licencia

El código, los textos y los datos sintéticos del material base se distribuyen bajo [CC BY 4.0](LICENSE). Los datos de Yahoo Finance de `data_real/` **no** se incluyen bajo esa licencia y se usan con fines educativos.
