# Temas del curso T03–T14 en Ernesto Investing AI (Proyecto final, Semana 15)

La rúbrica del proyecto final pide los temas T03 a T14 «visibles y con evidencia». Ese criterio vale el 20 % de la nota. La guía del Lab 15 (L.3.4) y la Spec v3 (F.4.5) dicen qué debe verse de cada tema.

Este documento responde tres preguntas por tema:
1. **Qué se ve en el sitio.** Va con un enlace que abre la vista exacta; sirve para la demo y el video.
2. **Dónde está en el código.** Para mostrarlo en el IDE.
3. **Con qué se comprueba.** Las pruebas automáticas y los documentos de evidencia.

Al final de cada tema se dice qué **no** está comprobado.

Sitio: <https://josmart04.github.io/EquipoA_ErnestoInvestingAI/> · Repositorio: <https://github.com/JosMart04/EquipoA_ErnestoInvestingAI>

## Resumen

| Tema | Qué pide la guía | Dónde se ve | Evidencia principal |
|---|---|---|---|
| T03–T04 Análisis de tareas y prototipos | Tareas principales y prototipos del módulo nuevo | [Cómo funciona](https://josmart04.github.io/EquipoA_ErnestoInvestingAI/como-funciona.html) | [Análisis de tareas](../prototipos/S15_como_funciona/tareas.md), [prototipo](../prototipos/S15_como_funciona/prototipo.html) y [revisión P03](../prototipos/S15_como_funciona/README.md) |
| T05–T06 Factores humanos y metáforas | Metáforas y modelo mental coherentes | Glosario de Ayuda, «SIMULACIÓN», objetivos de 24 px | [Matriz de Norman](../modelo-conceptual/norman.md), [glosario](../modelo-conceptual/glosario.md), [`glosario.test.mjs`](../../tests/unit/glosario.test.mjs) |
| T07 Diseño de interfaces | Principios y guías aplicados | Ficha de la IA en cada modelo (pautas de Amershi) | `EIA.ui.fichaIA` en [`js/common.js`](../../js/common.js), [capturas de la interfaz](../capturas/ui/README.md) |
| T09 Errores y ayuda | Mensajes, estados de error y ayuda contextual | Confirmación de órdenes, «Deshacer», rutas inválidas, Ayuda | [`vigilancia.spec.mjs`](../../tests/e2e/vigilancia.spec.mjs), [`web.spec.mjs`](../../tests/e2e/web.spec.mjs), [mapa de rutas](../web/README.md) |
| T10–T11 Evaluación y heurística | Evaluación documentada con severidad | Las correcciones de los 13 hallazgos | [Evaluación heurística y WCAG](../evaluacion/S15_evaluacion_heuristica_WCAG.md), [CSV de hallazgos](../evaluacion/S15_hallazgos_evaluacion_IA.csv) |
| T12 Accesibilidad | WCAG verificado; el color nunca es el único indicador | Centro de accesibilidad (tecla A), ▲/▼ con palabra | [`axe.spec.mjs`](../../tests/a11y/axe.spec.mjs), [barrido WCAG](../evaluacion/datos/), [guía de accesibilidad](../guia-usuario/accesibilidad.md) |
| T13 Internacionalización | es-PE, en-US y ar-EG con `lang` y `dir` correctos | Selector de idioma, `?lang=ar-EG` | [`docs/i18n/`](../i18n/README.md), [`nucleo.i18n.test.mjs`](../../tests/unit/nucleo.i18n.test.mjs) |
| T14 Modelos conceptuales y web | Glosario, rutas propias, rendimiento percibido | Cómo funciona, URL con estado, 404, PWA | [Modelo conceptual](../modelo-conceptual/objetos.md), [rutas](../web/README.md), [rendimiento](../rendimiento/README.md), [UML](../uml/README.md) |

T08 no figura en la tabla de la guía ni en la de la Spec, así que no tiene sección propia.

## T03–T04 · Análisis de tareas y prototipos

**Qué se ve.** El módulo nuevo [Cómo funciona](https://josmart04.github.io/EquipoA_ErnestoInvestingAI/como-funciona.html), en el bloque Cuenta de la barra lateral. Responde las cinco tareas del análisis:
1. de dónde salen los datos;
2. qué tan recientes son;
3. qué corre en Python y qué en el navegador;
4. los cortes mensuales;
5. ir a la fuente.

Con [`?modo=real`](https://josmart04.github.io/EquipoA_ErnestoInvestingAI/como-funciona.html?modo=real), cada corte es un botón que abre Clasificación en esa fecha.

**Dónde está en el código.** [`como-funciona.html`](../../como-funciona.html) y [`js/como-funciona.js`](../../js/como-funciona.js). Las funciones puras del modelo de vista (`pasos`, `cuenta`, `frescura`, `donde`, `cortes`, `estadoEjecucion`) están separadas del pintado.

**Con qué se comprueba.**
- [`tareas.md`](../prototipos/S15_como_funciona/tareas.md): análisis jerárquico de tareas (HTA) con tres tipos de usuario, el objetivo y sus subtareas.
- [`prototipo.html`](../prototipos/S15_como_funciona/prototipo.html): prototipo previo al código, con cuatro estados (con datos, cargando, sin datos, error).
- [`README.md`](../prototipos/S15_como_funciona/README.md) de la misma carpeta: la revisión con la lista del prompt P03, cómo se pasó a código, lo que cambió al programarlo y el prompt equivalente para Figma Make.
- [`como-funciona.test.mjs`](../../tests/unit/como-funciona.test.mjs) y [`como-funciona.spec.mjs`](../../tests/e2e/como-funciona.spec.mjs).
- Antes del proyecto final, las pantallas de los 9 módulos se diseñaron en Figma Make: el export sin editar está en [`figma-src/`](../../figma-src/) y las capturas en [`docs/capturas/figma/`](../capturas/figma/).

**No comprobado.** El prototipo de la Semana 15 lo generó Claude Code como HTML, no con Figma Make (decisión del 7-dic, D-31), y no se probó con personas.

## T05–T06 · Factores humanos y metáforas

**Qué se ve.**
- **Metáforas del dominio:**
  - la cinta de cotizaciones, las velas y la cartera;
  - la liga, en Leaderboard;
  - los votos de los modelos, en el consenso de Clasificación;
  - el recorrido numerado de los datos, en Cómo funciona.
- **Lo simulado nunca parece real:** «SIMULACIÓN» queda siempre a la vista en Trading, Historial y Leaderboard, y en cada confirmación de orden.
- **Un rótulo por concepto:** el caso del docente, «Regresión 30 días», pasó a «Regresión a 30 sesiones», y el modo de los datos del curso se llama «DataLab», como en la línea base del curso.
- **Factores motores:**
  - ningún control mide menos de 24 px;
  - el sitio se maneja con teclado, cabeza, manos, voz o un interruptor.
- **Memoria:** el estado vive en la URL y en las migas de pan, y el buscador (tecla B) y el menú contextual dejan reconocer en lugar de recordar.

**Dónde está en el código.**
- Textos: [`locales/es-PE.json`](../../locales/es-PE.json), un rótulo por concepto.
- Estilos: [`css/styles.css`](../../css/styles.css), con tokens y objetivos de 24 px.
- Modalidades: [`js/a11y/`](../../js/a11y/).

**Con qué se comprueba.**
- Documentos: la [matriz de los tres modelos de Norman](../modelo-conceptual/norman.md), la [tabla de objetos](../modelo-conceptual/objetos.md) y el [glosario](../modelo-conceptual/glosario.md).
- [`glosario.test.mjs`](../../tests/unit/glosario.test.mjs): falla si vuelven rótulos viejos en cualquiera de los 13 idiomas.
- [`estabilidad.test.mjs`](../../tests/unit/estabilidad.test.mjs): objetivos de 24 px.
- [`vigilancia.spec.mjs`](../../tests/e2e/vigilancia.spec.mjs): «SIMULACIÓN» siempre visible.

**No comprobado.** El modelo mental de cada concepto figura «sin evidencia» en la matriz de Norman: no hubo pruebas con personas ([`docs/pruebas-personas.md`](../pruebas-personas.md)).

## T07 · Diseño de interfaces

**Qué se ve.**
- **Ficha de la IA** en los cinco módulos con modelos (Clasificación, Regresión, Optimizador, Portafolios y Backtesting). Responde cinco preguntas con las pautas de interacción humano-IA de Amershi et al. (2019):
  - qué hace (G1);
  - qué tan bien lo hace (G2);
  - por qué dice lo que dice (G11);
  - qué controlas (G17);
  - cuándo ignorarla (G10).

  Desde la Semana 15, la ficha cita esa fuente (hallazgo H-11).
- **Consistencia:**
  - las páginas comparten el mismo armazón: barra lateral por bloques, barra superior, aviso, migas y pie;
  - todas usan los mismos componentes de carga, vacío y error, y los mismos tokens de color en claro y oscuro.
- **Jerarquía:** el dato principal primero (KPI, consenso, mediana) y el detalle después, con una tabla alternativa por gráfico.

**Dónde está en el código.**
- `EIA.ui.fichaIA`, `EIA.ui.vacio` y `EIA.ui.error` en [`js/common.js`](../../js/common.js);
- [`css/styles.css`](../../css/styles.css): una sola hoja con variables de tema;
- `NAVEGACION` en `js/common.js`: los bloques de la barra lateral.

**Con qué se comprueba.**
- [Capturas antes y después de la interfaz](../capturas/ui/README.md).
- [`nucleo.css.test.mjs`](../../tests/unit/nucleo.css.test.mjs): los dos temas definen los mismos tokens y el foco siempre es visible.
- [`evaluacion_s15.test.mjs`](../../tests/unit/evaluacion_s15.test.mjs): la fuente de las pautas en la ficha (H-11).

**No comprobado.** Que las fichas se entiendan solo lo confirmaría una prueba con personas.

## T09 · Errores y ayuda

**Qué se ve.**
- **Prevención de errores:**
  - confirmación antes de cada orden simulada;
  - validación en línea en Trading, que dice el máximo que se puede vender (H-07);
  - umbrales de alerta validados en la misma fila.
- **Recuperación:**
  - «Deshacer» al quitar un activo de la watchlist o borrar una alerta, una notificación o una recomendación descartada;
  - la tecla Z deshace lo último.
- **Rutas inválidas:**
  - un activo o un nivel que no existe muestra un aviso con salida;
  - una página que no existe lleva a la [404](https://josmart04.github.io/EquipoA_ErnestoInvestingAI/no-existe.html).
- **Errores de datos:**
  - estado de error con «Reintentar» y, si faltan los datos reales, con «Volver al Modo DataLab»;
  - sin conexión, la app instalada dice que los datos pueden estar desactualizados, con su fecha de corte;
  - en Cómo funciona, si GitHub no responde, la página lo dice y enlaza a Actions.
- **Ayuda contextual:**
  - [Ayuda](https://josmart04.github.io/EquipoA_ErnestoInvestingAI/ayuda.html), con buscador (`?q=`), atajos, comandos de voz, glosario y preguntas frecuentes;
  - la tecla «?» muestra los atajos;
  - el recorrido guiado es opcional;
  - el glosario de Ayuda explica los términos financieros que usa el sitio.

**Dónde está en el código.**
- [`js/trading.js`](../../js/trading.js) (validación y confirmación);
- `EIA.ui.deshacer`, `EIA.ui.error` y `EIA.ruta` en [`js/common.js`](../../js/common.js);
- [`js/ayuda.js`](../../js/ayuda.js), [`404.html`](../../404.html) y [`js/no-encontrada.js`](../../js/no-encontrada.js).

**Con qué se comprueba.**
- [`vigilancia.spec.mjs`](../../tests/e2e/vigilancia.spec.mjs): «Deshacer» en watchlist, alertas, notificaciones y datos.
- [`web.spec.mjs`](../../tests/e2e/web.spec.mjs): rutas inválidas, 404 y búsqueda de Ayuda en la URL.
- [`evaluacion.spec.mjs`](../../tests/e2e/evaluacion.spec.mjs): el máximo en el error de Trading (H-07).
- [`pwa.spec.mjs`](../../tests/e2e/pwa.spec.mjs): el aviso sin conexión.
- [`como-funciona.spec.mjs`](../../tests/e2e/como-funciona.spec.mjs): GitHub sin responder.

**No comprobado.** Si los mensajes se entienden a la primera solo se sabe con personas.

## T10–T11 · Evaluación y heurística

**Qué se ve.** Las correcciones de la evaluación, por ejemplo:
- la insignia «IA» de la barra lateral;
- los filtros de Recomendaciones;
- la nota de volatilidad y beta del Dashboard;
- la columna «Ir a» de la tabla del universo.

Las capturas antes y después de cada hallazgo están en [`docs/evaluacion/capturas/`](../evaluacion/capturas/).

**Dónde está en el código.**
- Herramientas: [`tools/evaluacion/`](../../tools/evaluacion/), con el barrido WCAG, las capturas, la fuente única de los hallazgos y la métrica de cada uno.
- Pruebas de cada corrección: [`evaluacion.spec.mjs`](../../tests/e2e/evaluacion.spec.mjs) y [`evaluacion_s15.test.mjs`](../../tests/unit/evaluacion_s15.test.mjs).

**Con qué se comprueba.**
- [`S15_evaluacion_heuristica_WCAG.md`](../evaluacion/S15_evaluacion_heuristica_WCAG.md):
  - el método: las 10 heurísticas de Nielsen y WCAG 2.2 AA;
  - un barrido de todas las páginas en los dos modos, tres idiomas y dos anchos;
  - 13 hallazgos con severidad 0–4, evidencia y corrección;
  - las correcciones y lo que sigue abierto.
- [CSV de hallazgos](../evaluacion/S15_hallazgos_evaluacion_IA.csv), con las columnas de la plantilla del docente.
- Mediciones antes y después de cada corrección: [`docs/rendimiento/`](../rendimiento/README.md), con su [CSV en el formato de la plantilla](../rendimiento/S15_mediciones_antes_despues_PRUEBA_TECNICA_BOT.csv).
- Antes, la [auditoría P08](../informe/auditoria_P08.md) revisó el sistema completo.

**No comprobado.**
- La evaluación la hizo Claude Code, asistida por IA y declarada; no la hicieron personas.
- H-12 (si «DataLab» se entiende) solo lo pueden confirmar personas.
- Safari, Firefox y los lectores de pantalla reales quedaron «No verificable».

## T12 · Accesibilidad

**Qué se ve.**
- **Lo básico:** todo se maneja con teclado, con foco visible y «Saltar al contenido», y cada gráfico tiene su tabla alternativa.
- **Nunca solo color:** SUBE ▲ y BAJA ▼ van siempre con la palabra y el símbolo, con contraste de 4,5:1 o más en claro y oscuro.
- **Centro de accesibilidad** (tecla A): tamaño de texto, alto contraste, reducir movimiento, espaciado, tramas en los gráficos, fuente legible y cursor grande.
- **Otras formas de usar el sitio:** lectura en voz alta, sonificación de los gráficos y puntero con la cabeza o las manos (la cámara se procesa en el navegador), más un interruptor y la voz (tecla V).

**Dónde está en el código.**
- [`js/a11y/`](../../js/a11y/): panel, bus de entrada, puntero, cámara, barrido, voz y sonido;
- `EIA.ui.grafico` en [`js/common.js`](../../js/common.js): resumen, tabla alternativa y exploración punto a punto.

**Con qué se comprueba.**
- [`axe.spec.mjs`](../../tests/a11y/axe.spec.mjs): axe con las reglas WCAG 2.2 AA en todas las páginas, en los dos modos, dos temas y dos anchos.
- [`lectura.spec.mjs`](../../tests/e2e/lectura.spec.mjs): lectura y exploración de gráficos.
- [`nucleo.css.test.mjs`](../../tests/unit/nucleo.css.test.mjs): contraste y foco.
- El [barrido WCAG del proyecto final](../evaluacion/datos/) y la [guía de accesibilidad para usuarios](../guia-usuario/accesibilidad.md).

**No comprobado.** No se probó con lectores de pantalla reales (NVDA, JAWS, VoiceOver) ni con personas con discapacidad.

## T13 · Internacionalización

**Qué se ve.**
- 13 idiomas, que se cambian sin recargar desde la barra superior o con `?lang=`.
- En [inglés](https://josmart04.github.io/EquipoA_ErnestoInvestingAI/index.html?lang=en-US) y en [árabe](https://josmart04.github.io/EquipoA_ErnestoInvestingAI/index.html?lang=ar-EG), `<html>` cambia `lang` y `dir`. En árabe, la interfaz, los gráficos y las flechas del teclado se espejan.
- Números, fechas, plurales y orden alfabético salen de `Intl`, y la hora de cierre se muestra en tu zona horaria.
- En japonés, chino y coreano, el rojo indica alza, siempre con ▲ y ▼.

**Dónde está en el código.**
- [`locales/`](../../locales/): un JSON por idioma más el manifiesto;
- `EIA.t` y `EIA.fmt` en [`js/common.js`](../../js/common.js);
- [`tools/i18n/`](../../tools/i18n/): fusión de claves, revisión de completitud y `hreflang`.

**Con qué se comprueba.**
- [`nucleo.i18n.test.mjs`](../../tests/unit/nucleo.i18n.test.mjs): claves y plurales de los 13 diccionarios.
- [`nucleo.intl.test.mjs`](../../tests/unit/nucleo.intl.test.mjs): formatos.
- [`como-funciona.spec.mjs`](../../tests/e2e/como-funciona.spec.mjs): en-US y ar-EG con `dir`.
- La [medición antes y después de la internacionalización](../i18n/README.md), la [guía técnica](../i18n/guia_tecnica.md) y el [glosario de traducción](../i18n/glosario.md).

**No comprobado.** Los idiomas distintos de es-PE y en-US son borradores generados con IA, sin revisión de hablantes. El sitio lo dice en cada uno.

## T14 · Modelos conceptuales y web

**Qué se ve.**
- **El modelo conceptual del sistema:** [Cómo funciona](https://josmart04.github.io/EquipoA_ErnestoInvestingAI/como-funciona.html) explica, con los datos del momento, que Actions calcula, Pages publica y el navegador lee los JSON.
- **Glosario:** un rótulo por concepto, aplicado en los 13 idiomas y visible en Ayuda.
- **Rutas propias:**
  - el activo, el nivel y los filtros viven en la URL;
  - cambiar de recurso crea historial y refinar no;
  - Atrás, Adelante, recargar y «Copiar enlace» devuelven la misma vista.
- **Rendimiento percibido:** CLS 0 en todas las páginas (cada contenedor reserva su alto) y LCP medido.
- **PWA:** se instala y abre sin conexión.

**Dónde está en el código.**
- `EIA.ruta` en [`js/common.js`](../../js/common.js): una sola regla para todas las rutas;
- [`sw.js`](../../sw.js) y [`manifest.webmanifest`](../../manifest.webmanifest);
- la reserva de alto en [`css/styles.css`](../../css/styles.css) (`.reserva`).

**Con qué se comprueba.**
- Modelo conceptual: el [diagrama de clases y la tabla de objetos](../modelo-conceptual/objetos.md) y los [diagramas UML](../uml/README.md) de casos de uso, componentes, secuencia y actividades.
- Rutas: el [mapa de rutas y el CSV de rutas probadas](../web/README.md), [`ruta.test.mjs`](../../tests/unit/ruta.test.mjs) y [`web.spec.mjs`](../../tests/e2e/web.spec.mjs).
- Rendimiento: las [mediciones de laboratorio](../rendimiento/README.md) con [`tools/medir_web.mjs`](../../tools/medir_web.mjs) (3 repeticiones y la mediana) y [`estabilidad.test.mjs`](../../tests/unit/estabilidad.test.mjs).
- PWA: [`pwa.test.mjs`](../../tests/unit/pwa.test.mjs) y [`pwa.spec.mjs`](../../tests/e2e/pwa.spec.mjs).

**No comprobado.** Las mediciones son de laboratorio (un equipo, `PRUEBA_TECNICA_BOT`), no de campo, y no incluyen INP.
