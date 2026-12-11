# Declaración de uso de IA (Spec W14 G.7.9 y Lab 15, entregable 7)

**Proyecto:** Ernesto Investing AI · IHC 2026-II · FISI-UNMSM · Equipo A.
**Alcance:** todo el proyecto, con detalle del proyecto final (Semana 15, desde el commit de partida `6c74945`, etiqueta `w15-antes`) y de la versión final (Semana 14, desde `5619db6`).

## Qué herramientas se usaron

| Herramienta | Modelo | Periodo | Para qué |
|---|---|---|---|
| Claude (claude.ai) con el conector de Figma | Claude Opus 5.5 | 16-nov | Mockups de Figma Make (sin generación de la IA de Make) |
| Claude Code | Claude Fable 5.2 | 16-nov | Plan, contrato de datos y primeros módulos |
| Claude Code | Claude Opus 5.5 | desde el 17-nov | Sitio (HTML, CSS y JavaScript), accesibilidad, internacionalización, pruebas, documentación y, en la Semana 14, toda la versión final |
| Codex | GPT-6 Astra | hasta el 17-nov | Pipeline de datos reales, pruebas E2E y de accesibilidad, CI y auditoría P08 (D-24: desde entonces no participa) |

## Qué hizo la IA en la Semana 15 (proyecto final)

Claude Code (Opus 5.5) planificó y ejecutó por bloques lo que pide el Lab 15, con un PR por bloque (T-131 a T-137), fusionado solo con QA en verde:

- **«Modo DataLab» (T-131):** el nombre que usa la línea base del docente, en el texto visible de los 13 idiomas.
- **Evaluación (T-132, línea A):** evaluación heurística (Nielsen) y WCAG 2.2 AA de todas las páginas, con barrido automático, inspección y reproducción de cada hallazgo. **Es una evaluación asistida por IA, no de un grupo de evaluadores ni de personas usuarias** ([`docs/evaluacion/`](../evaluacion/)).
- **Correcciones (T-133, línea B):** los 13 hallazgos, cada uno con su prueba, su captura antes y después y la medición con 3 repeticiones y la mediana.
- **Módulo nuevo «Cómo funciona» (T-134, línea C):** el análisis de tareas, el prototipo y el código. **El prototipo lo generó Claude Code como HTML estático, no con Figma Make**, por decisión de Josué. Se publicó como artefacto privado para que el equipo lo revisara antes de programar ([`docs/prototipos/S15_como_funciona/`](../prototipos/S15_como_funciona/)).
- **Documentación (T-135):** la sección del proyecto final del README, `requirements.txt` y el mapa de temas T03–T14 ([`docs/curso/`](../curso/)).
- **Informe final (T-136):** generado desde el repositorio con `tools/informe/generar_informe_s15.cjs`, que lee las cifras de los CSV, los JSON, los workflows, git y las pruebas. La carátula es la del informe de la Semana 13. También esta sección y la carpeta [`docs/entrega/`](../entrega/).
- **Auditoría del sitio publicado y medición final (T-137):** una herramienta recorre la URL de GitHub Pages en todas las páginas, modos, idiomas y anchos, y los casos de ruta; encontró un detalle de la 404 en rutas profundas, que se corrigió con evidencia antes y después. También la medición final de las 18 páginas ([`docs/web/`](../web/S15_auditoria_sitio_publicado.md), [`docs/rendimiento/`](../rendimiento/README.md)). Es una prueba automática, no con personas.
- **Registro de la entrega (T-138):** agregó al repositorio la PPT, el guion y los enlaces de los videos que le pasó el equipo, leyó de YouTube la duración, la resolución y la visibilidad de cada video ([`S15_videos_youtube.csv`](../entrega/S15_videos_youtube.csv)) y completó la autoevaluación del verificador 15.2 con sus salvedades ([`docs/entrega/`](../entrega/README.md)).
- **Traducciones** de los textos nuevos a 12 idiomas, generadas por la IA.

**Lo que no hizo Claude Code en la Semana 15:** la PPT, el guion y los tres videos de exposición los preparó el equipo; Claude Code solo los incorporó al repositorio (T-138). Según el guion, cada integrante grabó su propia voz, y las imágenes del sitio, del código, de GitHub y de las láminas se montaron en la edición. Si el equipo se apoyó en otras herramientas de IA para la PPT o el guion, lo declara el equipo: la Spec lo permite, declarándolo, en todo salvo en generar el video con NotebookLM o Gemini.

## Qué hizo la IA en la Semana 14

Claude Code (Opus 5.5) planificó y ejecutó, por bloques y con un PR cada uno, lo que pide la Spec W14:

- **Medición (T-120 y T-121):** `tools/medir_web.mjs`, que replica la auditoría del docente, y la corrección del CLS de 0,68 / 0,76 a 0.
- **Comportamiento web (T-122):** estado en la URL, historial, rutas inválidas, «Copiar enlace» y `404.html`.
- **Alcance funcional (T-123 y T-124):** edición y deshacer, «SIMULACIÓN» visible, «Dónde se guardan tus datos» y el bloque Recomendaciones.
- **Aceleradores (T-125), modelo conceptual y glosario (T-126) y PWA (T-127).**
- **Entregables (T-128):** diagramas UML, notebook, CSV, documento final, checklist y esta declaración.
- **Traducciones** de los textos nuevos a 12 idiomas, generadas por la IA.
- **Video de demostración (G.7, entregable 8), a pedido de Rony Grijalva:** Claude Code (Claude Opus 5.5) escribió el guion, grabó el sitio publicado con un navegador automatizado (Playwright con Microsoft Edge), generó la narración con voz sintética (Microsoft Edge TTS, voz `es-PE-CamilaNeural`) y armó dos versiones de 2:51: una con voz y otra sin voz, con subtítulos. Lo que se ve son pantallas reales del sitio; la voz no es de una persona del equipo. El video está en Google Drive (enlace en el README) y el guion en [`docs/video/`](../video/).

## Qué decidió y revisó el equipo (personas)

- **Josué, en la Semana 15 (7-dic, D-31):**
  - adoptar «DataLab»;
  - que la evaluación la haga la IA, asistida y declarada;
  - que el prototipo pueda ser un artefacto de la IA, sin Figma Make;
  - permitir cambios en el sitio hasta el jueves 10-dic;
  - que la PPT, el guion y el video los haga otro integrante.
- **Josué (coordinación):** aprobó el plan de la versión final y tomó las decisiones de D-27:
  - no hacer pruebas con personas, y declararlo;
  - cumplir la G.5.4: no secuestrar atajos del navegador;
  - que la IA genere todos los entregables menos el video.
  Aprobó también el límite de 30 minutos de la CI.
- **Revisión:** el equipo revisa los PR antes de fusionarlos. Ninguno se fusionó sin la CI en verde: pruebas unitarias, búsqueda de secretos y E2E con axe.
- **Lo que queda a cargo del equipo:** revisar el video de 3 minutos (G.7, entregable 8) y la sustentación.

## Cómo se verificó lo que hizo la IA

- **Pruebas automáticas en cada PR:** más de 360 pruebas unitarias, y E2E con Playwright y axe a 1280 y 390 px en tema claro y oscuro. Cada hallazgo corregido en la Semana 15 tiene su propia prueba.
- **Cifras recalculadas:** el generador del informe final recalcula las medianas de las mediciones y se detiene si alguna no coincide con la que calcula `tools/evaluacion/resumen_mediciones_s15.py`.
- **Mediciones de laboratorio** con el método del docente: 3 repeticiones, mediana, mismo equipo y red.
- **Revisión en el navegador** de cada cambio visible, incluidos 360 px, RTL y sin conexión.
- **Rotulado de evidencia:** todo lo que generó un robot lleva `PRUEBA_TECNICA_BOT`.

## Límites que se declaran

- **No hubo pruebas con personas:** la columna del modelo mental de Norman dice «sin evidencia» ([`docs/pruebas-personas.md`](../pruebas-personas.md)). La evaluación de la Semana 15 es experta y asistida por IA; lo que solo pueden confirmar personas está marcado aparte, como H-12 (si «DataLab» se entiende).
- **El análisis de tareas no se hizo observando a personas:** las tareas salen de la guía y de la rúbrica.
- **Traducciones sin revisión de hablantes nativos:** las de los 12 idiomas son de IA y no las revisó ningún hablante nativo. qu-PE es un borrador.
- **Sin cifras inventadas:** ninguna cifra se escribió a mano. Todo se lee de los JSON del curso o de la publicación real, o se deriva y se declara.
- **Recomendaciones:** son educativas y **no son asesoría de inversión**.

## Dónde están los prompts

- **Prompts literales:** [`PROMPTS_USADOS.md`](../../PROMPTS_USADOS.md), compilado con `node tools/compilar_prompts.mjs`.
- **Prompts por herramienta:** [`docs/ia/prompts/`](prompts/).
- **Decisiones:** [`docs/ia/DECISIONES.md`](DECISIONES.md).
- **Bitácora entre herramientas:** [`docs/ia/BITACORA.md`](BITACORA.md).
- **Coautoría en git:** cada commit asistido lleva `Co-Authored-By`.
