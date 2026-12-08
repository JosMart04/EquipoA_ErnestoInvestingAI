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
- [Módulos](#módulos)
- [Características](#características)
- [Tecnologías](#tecnologías)
- [Arquitectura](#arquitectura)
- [Empezar](#empezar)
- [Pruebas y calidad](#pruebas-y-calidad)
- [Datos y procedencia](#datos-y-procedencia)
- [Accesibilidad](#accesibilidad)
- [Idiomas](#idiomas)
- [Entregables](#entregables)
- [Créditos y uso de IA](#créditos-y-uso-de-ia)
- [Licencia](#licencia)

## Acerca del proyecto

**Ernesto Investing AI** reúne en un solo sitio web los **9 módulos** del sistema propuesto en el curso. Hay 4 heredados del material base: Dashboard, Watchlist, Trading y Leaderboard. Los otros 5 son nuevos: Clasificación, Regresión, Optimizador, Portafolios y Backtesting.

Además tiene **7 pantallas de apoyo**: Detalle de activo, Comparador, Historial de órdenes, Perfil, Configuración, Ayuda y Acerca de. En total son **16 páginas**, agrupadas en la barra lateral por los bloques de la Spec W13 (G.4): Mercado, Vigilancia, Modelos, Cartera, Operación y Cuenta.

El objetivo de IHC es que una persona sin formación financiera **entienda qué hace cada modelo, qué tan bien lo hace y por qué dice lo que dice**. Por eso cada módulo trae una ficha de la IA, verificaciones visibles y resultados publicados **tal como salen**, aunque sean desfavorables. La accesibilidad cubre teclado, lector de pantalla, sonido, cámara (cabeza o manos), un interruptor y voz.

El sitio funciona con dos fuentes de datos intercambiables:

| Modo | Fuente | Para qué |
|---|---|---|
| **DataLab** (por defecto; antes «Profesor») | Los 13 JSON sintéticos del curso (`data/`), intocables | Cumplir la guía del curso al pie de la letra |
| **Real** | Precios de Yahoo Finance y modelos entrenados por el equipo (`data_real/`), con 12 cortes mensuales | Ver el mismo sistema con datos y modelos reales |

### Proyecto final (Semana 15)

- **Commit de partida:** [`6c74945`](https://github.com/JosMart04/EquipoA_ErnestoInvestingAI/commit/6c74945), con la etiqueta git `w15-antes`. Todo lo posterior es el trabajo del proyecto final y se ve en el historial.
- **Relación con la línea base del curso:** el repositorio `mbaernestocr-tech/w14-investing-ai-linea-base` es una copia de nuestro commit `9961b4b` (PR #61) que el docente comparte con todo el curso. De ella adoptamos el nombre **«Modo DataLab»** para el modo de los datos sintéticos (antes «Modo profesor»), en los 13 idiomas (D-30).

### Versión final (Semana 14)

- **Commit de partida:** [`5619db6`](https://github.com/JosMart04/EquipoA_ErnestoInvestingAI/commit/5619db6), con la etiqueta git `w14-antes`. La Spec W14 (G.3) evalúa al Equipo A desde ese commit, así que todo lo posterior es el aporte de esta semana y se ve en el historial.
- **Línea base de otros equipos:** el docente recomienda este repositorio como línea base del curso. Si lo reutilizas, conserva la licencia [CC BY 4.0](LICENSE) y acredita al Equipo A y al material base del docente.
- **Medición antes y después:** `node tools/medir_web.mjs` replica la auditoría de laboratorio del docente (LCP, CLS, desborde, objetivos menores de 24 px, manifiesto, service worker y axe), con 3 repeticiones y la mediana. Los resultados están en [`docs/rendimiento/`](docs/rendimiento/).
- **Estabilidad visual (T-121):** CLS 0 en las 16 páginas, a 1366 y 390 px (antes 0,684 / 0,764), y ningún control menor de 24 px.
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

Capturas antes y después de la interfaz en [docs/capturas/ui/](docs/capturas/ui/README.md).

## Características

- **Ninguna cifra escrita a mano:** todo se lee de los JSON o se deriva y se declara ([contrato de datos](docs/CONTRATO_DATOS.md)).
- **Solo dos clases:** SUBE ▲ o BAJA ▼, siempre con palabra y símbolo, nunca solo con color.
- **13 idiomas**, incluidos dos de derecha a izquierda (árabe y hebreo), sin recargar la página. Usa formatos, plurales y orden de `Intl`, la hora de cierre en tu zona horaria y pseudolocalización ([ver Idiomas](#idiomas)).
- **Interfaz de plataforma real:**
  - barra lateral por bloques, plegable, que en el celular se vuelve cajón;
  - buscador global (`Ctrl+K` o `/`);
  - estado del mercado de Nueva York y cinta de cotizaciones pausable;
  - centro de notificaciones (alertas disparadas y órdenes);
  - **confirmación antes de cada orden**;
  - estados de carga, vacío y error;
  - recorrido guiado opcional.
- **Temas claro y oscuro** (también en los gráficos), alto contraste y diseño adaptable hasta 375 px.
- **Recálculo en el navegador** en el Modo real: el backtesting y las fronteras se recalculan en Web Workers con otro periodo o ventana.
- **Cortes históricos:** se puede ver cómo estaban los modelos al cierre de cada uno de los últimos 12 meses.
- **Estado compartido** entre módulos: la watchlist, la cartera elegida, «Llevar a Trading» y las migas de pan.
- **Sin compilación:** HTML, CSS y JavaScript puros. El sitio se sirve tal cual desde GitHub Pages.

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
├── index.html … acerca.html        16 páginas: 9 módulos y 7 de apoyo (contenedores vacíos + data-i18n)
├── assets/iconos.svg               iconos propios (sprite SVG) de la barra lateral y la barra superior
├── css/styles.css                  única hoja de estilos (temas, alto contraste, componentes)
├── js/
│   ├── common.js                   núcleo EIA: datos, modos, i18n, formatos, componentes, ciclo de vida
│   ├── <módulo>.js                 modelo de vista puro (probado en Node) + pintado
│   ├── lib/                        algoritmos puros: markowitz, nsga2, nsga3, backtest, estadística, señales…
│   ├── workers/                    recálculo fuera del hilo de la interfaz (Modo real)
│   └── a11y/                       panel, bus de entrada, puntero, cámara, cabeza, manos, barrido, voz, sonido
├── locales/                        textos visibles: un JSON por idioma + index.json (manifiesto)
├── data/                           13 JSON del profesor (no se modifican)
├── data_real/                      mismo esquema con datos reales + cortes/ + precios/
├── pipeline/                       descarga, entrenamiento de modelos, optimización y backtesting (Python)
├── tests/                          unit/ (Node), e2e/ y a11y/ (Playwright + axe), datos/ (Python)
├── tools/validar_contrato.py       validación del contrato de datos en ambos modos
├── tools/i18n/                     medición A/B, revisión de completitud, armado de diccionarios y hreflang
├── figma-src/                      export de Figma Make, sin editar
└── docs/                           contrato de datos, plan, coordinación, auditoría P08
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
.venv/Scripts/python -m pip install -r pipeline/requirements.txt
.venv/Scripts/python -m pipeline.ejecutar --salida data_real --modo completo
.venv/Scripts/python tools/validar_contrato.py data_real --modo real
```

El entrenamiento corre en CPU y puede tardar, sobre todo con los 12 cortes. Los detalles (embargo de 30 sesiones, prueba externa de 252 fechas, hiperparámetros y limitaciones) están en [pipeline/README.md](pipeline/README.md).

## Pruebas y calidad

```bash
node --test "tests/unit/*.test.mjs"          # pruebas unitarias del sitio
npm ci --prefix tests --ignore-scripts
npx --prefix tests playwright install chromium
npm --prefix tests run test:e2e              # E2E y axe en ambos temas, modos y anchos
python tools/validar_contrato.py data --modo profesor
```

- **252 pruebas unitarias** de JavaScript (23-nov-2026; validan los 13 diccionarios), **31 de Python** y la suite de navegador (Playwright + axe sin violaciones *serious* o *critical* en las 16 páginas, ambos temas, modos y anchos).
- Cada PR pasa por GitHub Actions: pruebas, escaneo de secretos con Gitleaks y la suite E2E. Solo se fusiona con todo en verde.
- La [auditoría P08](docs/informe/auditoria_P08.md) revisa el sistema completo de forma independiente.

## Datos y procedencia

- **Modo DataLab (`data/`):** historia y resultados **sintéticos** del curso, al cierre del 11-nov-2026. No se modifican ni se «corrigen». Por ejemplo, en Backtesting las tres carteras pierden frente a SPY y se explica por qué.
- **Modo real (`data_real/`):** precios ajustados de **Yahoo Finance, obtenidos con yfinance** (proyecto no afiliado a Yahoo), con fines educativos. Pueden tener retrasos o errores. Los modelos los entrena el equipo con una prueba temporal externa y embargo. La fecha de corte y la procedencia están en `meta.json`.
- **Actualización automática:** un flujo de GitHub Actions actualiza los datos reales de lunes a viernes a las 22:15 UTC y los cortes cada domingo.
- **Limitaciones declaradas:** la historia ajustada puede revisarse después de un corte, el universo fijo introduce sesgo de supervivencia y los modelos predicen poco (se muestra con honestidad en cada ficha).

## Accesibilidad

El sitio apunta a **WCAG 2.2 AA**. Hay un **Centro de accesibilidad** en la cabecera (`Alt+Shift+A`):

| Modalidad | Cómo |
|---|---|
| Teclado y lector de pantalla | Todo se opera con teclado, foco visible, «Saltar al contenido», regiones vivas y tabla alternativa en cada gráfico |
| Lectura y sonido | Resumen automático de cada gráfico, «Leer en voz alta» y exploración punto a punto con ←/→ y un tono por valor |
| Preferencias visuales | Tamaño de texto, alto contraste, reducir movimiento, espaciado, subrayar enlaces, tramas en gráficos, fuente legible y cursor grande |
| Cabeza | Puntero con la orientación de la cabeza (MediaPipe), calibración de 5 puntos y clic por permanencia, parpadeo largo o boca |
| Manos | Puntero con la mano, pellizco para hacer clic, puño para pausar y «V» con dos dedos para desplazar |
| Un interruptor | Barrido por grupos y elementos con Espacio o Enter |
| Voz | «Ir a clasificación», «activo Apple», «tema oscuro», «clic en…», con gramática propia en 12 idiomas; el quechua reconoce en español (`Alt+Shift+V`) |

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

## Entregables

| Entregable | Dónde |
|---|---|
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

El informe se regenera con los scripts de [`tools/informe/`](tools/informe/): las cifras se leen de los JSON, no se escriben a mano.

## Créditos y uso de IA

- **Material base y datos sintéticos:** Ernesto D. Cancho-Rodríguez (FISI-UNMSM), bajo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- **Equipo A, IHC 2026-II:** diseño en Figma, dirección del proyecto y pruebas con usuarios.
- **Asistencia de IA declarada:** el código y los textos se desarrollaron con asistencia de IA (Claude Code y Codex). Todo se ejecutó, verificó y revisó antes de integrarse. Cada commit asistido lleva coautoría y los prompts literales están en [`PROMPTS_USADOS.md`](PROMPTS_USADOS.md) (por herramienta, en [`docs/ia/prompts/`](docs/ia/prompts/)).

## Licencia

El código, los textos y los datos sintéticos del material base se distribuyen bajo [CC BY 4.0](LICENSE). Los datos de Yahoo Finance de `data_real/` **no** se incluyen bajo esa licencia y se usan con fines educativos.
