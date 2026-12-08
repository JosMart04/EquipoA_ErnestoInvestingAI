# Entrega del proyecto final (Lab 15) · Equipo A

Lista de lo que se entrega en el aula virtual, con dónde está cada cosa y cómo se comprobó. Sigue la Spec v3 del
proyecto final (F.5 Entregables y F.7 Rúbrica), el verificador de entrega del ejercicio 15.2 y la lista corta de
revisión de avances W14.

- **Entrega:** miércoles 9 de diciembre de 2026, 23:59, en el aula virtual (URL, PPT, informe y bitácora). Examen final:
  viernes 11 de diciembre.
- **Sitio:** <https://josmart04.github.io/EquipoA_ErnestoInvestingAI/>
- **Repositorio:** <https://github.com/JosMart04/EquipoA_ErnestoInvestingAI>
- **Commit de partida del proyecto final:** `6c74945` (etiqueta git `w15-antes`).

## Los 7 entregables (Spec v3, F.5)

| N.º | Entregable | Formato | Dónde | Estado |
|---|---|---|---|---|
| 1 | Demo desplegada pública | URL (GitHub Pages) | <https://josmart04.github.io/EquipoA_ErnestoInvestingAI/> | Listo |
| 2 | Repositorio público y compartido, con Actions funcionando | URL | <https://github.com/JosMart04/EquipoA_ErnestoInvestingAI> · [Actions](https://github.com/JosMart04/EquipoA_ErnestoInvestingAI/actions) | Listo |
| 3 | Video(s) de exposición públicos en YouTube, en español | Un video de 45 a 60 min, o 2 a 3 de unos 20 min | _Pendiente: URL de YouTube_ | **Lo graban los integrantes** |
| 4 | PPT usado en el video | .pptx y .pdf | _Pendiente_ | **Lo prepara un integrante** |
| 5 | Código fuente | Repositorio (y copia comprimida si el docente la pide) | El repositorio. Copia comprimida: `git archive --format=zip -o EquipoA_ErnestoInvestingAI.zip main` | Listo |
| 6 | Informe final con arquitectura, cambios propios, evaluación y mediciones antes/después | .docx y .pdf | [S15_EquipoA_Informe_Final.pdf](../informe/S15_EquipoA_Informe_Final.pdf) · [.docx](../informe/S15_EquipoA_Informe_Final.docx) | Listo |
| 7 | Bitácora de prompts y declaración de uso de IA en el desarrollo | .md | [PROMPTS_USADOS.md](../../PROMPTS_USADOS.md) · [DECLARACION_USO_IA.md](../ia/DECLARACION_USO_IA.md) | Listo |

### Para quien graba el video y arma la PPT

- **El video lo graban y narran los integrantes, operando la web en vivo.** La guía no acepta un video generado con IA
  (NotebookLM, Gemini) y la rúbrica lo califica «insuficiente». El de la Semana 14 se hizo con un navegador automatizado
  y voz sintética: **no sirve como modelo para este**.
- **Duración y formato:** 45 a 60 min en un video, o 2 a 3 de unos 20 min (15 a 25 cada uno), en YouTube y en español,
  a 1080p (mínimo 720p): la interfaz tiene letra pequeña.
- **Guion de la Spec (F.6):**
  1. PPT inicial: portada, integrantes, resumen de arquitectura y del sistema (5–8 min).
  2. Demo del sitio publicado (12–15 min).
  3. Arquitectura y código, con los módulos principales en el IDE (10–15 min).
  4. Despliegue: Pages, Actions y los workflows (8–10 min).
  5. PPT final: cómo se aplicaron los temas del curso, tabla F.4.5 (8–10 min).
- **Material de apoyo:**
  - [vistas listas para presentar](../../README.md#proyecto-final-semana-15): enlaces que abren cada vista exacta;
  - [temas T03–T14 con su evidencia](../curso/S15_temas_T03_T14.md): qué mostrar de cada tema y dónde está en el código;
  - el módulo [Cómo funciona](https://josmart04.github.io/EquipoA_ErnestoInvestingAI/como-funciona.html?modo=real), que
    sirve de guion para la parte de arquitectura y despliegue;
  - el [informe final](../informe/S15_EquipoA_Informe_Final.pdf), con las tablas y figuras de las mediciones.
- **Declaración:** si la PPT usa IA (diagramas, redacción), se declara en la PPT y en la bitácora.

## Autoevaluación con el verificador de entrega (ejercicio 15.2)

Las comprobaciones de formato usan las mismas expresiones regulares del verificador del docente; las aplica
[`tests/unit/repositorio.test.mjs`](../../tests/unit/repositorio.test.mjs) a las URL de este archivo. Lo demás se
comprobó el 8-dic-2026 con la API de GitHub (`gh`).

| Clave | Verificación | Estado | Evidencia |
|---|---|---|---|
| `pages_formato` | La URL de Pages tiene el formato usuario.github.io/repositorio | Cumple | Prueba unitaria |
| `repo_formato` | La URL del repositorio tiene el formato github.com/usuario/repositorio | Cumple | Prueba unitaria |
| `coincide` | Sitio y repositorio corresponden a la misma cuenta y nombre | Cumple | Prueba unitaria |
| `no_base` | Es el despliegue propio del equipo, no el de la línea base | Cumple | Prueba unitaria |
| `videos_url` | Las URL de los videos son de YouTube | Pendiente | Equipo |
| `duracion` | 45 a 60 min, o cada video de 15 a 25 min | Pendiente | Equipo |
| `resolucion` | 720p o más (recomendado 1080p) | Pendiente | Equipo |
| `pagesact` | Pages activo y el sitio abre sin errores | Cumple | Pages construido desde `main` (raíz); la [auditoría del sitio publicado](../web/S15_auditoria_sitio_publicado.md) recorre la URL pública en todas las páginas, modos, idiomas y anchos, sin errores de JavaScript ni de consola ni recursos fallidos |
| `actions` | Actions habilitadas; «Actualizar datos reales» ejecutado al menos una vez | Cumple | Corre de lunes a viernes y los domingos; la última ejecución programada terminó bien el 8-dic-2026 |
| `qa` | QA en verde en la rama principal | Cumple | QA en verde en `main` después de cada fusión; ningún PR se fusionó con QA en rojo |
| `readme` | README con las URL del equipo, no las de la línea base | Cumple | [README](../../README.md#proyecto-final-semana-15) |
| `lic` | Licencia CC BY 4.0 y atribución conservadas; commit de partida declarado | Cumple | [LICENSE](../../LICENSE) (GitHub la reconoce como CC-BY-4.0), créditos en el README y `w15-antes` |
| `ia` | Uso de IA declarado con los prompts | Cumple | [DECLARACION_USO_IA.md](../ia/DECLARACION_USO_IA.md) y [PROMPTS_USADOS.md](../../PROMPTS_USADOS.md) |
| `ppt` | PPT del video (.pptx y .pdf) lista | Pendiente | Equipo |
| `inf` | Informe final con mediciones antes/después | Cumple | [Informe final](../informe/S15_EquipoA_Informe_Final.pdf), sección 4 |
| `notebook` | El video no es uno generado con NotebookLM ni con Gemini; los integrantes hablan y operan la web | Pendiente | Equipo: es condición para que el video cuente |

## Rúbrica del proyecto final (ejercicio 15.3)

Qué evidencia hay para cada criterio. El nivel lo decide el docente; aquí solo se dice qué se puede mostrar.

| Criterio | Peso | Qué pide «excelente» | Evidencia |
|---|---|---|---|
| Demo desplegada | 20 % | Sitio público estable; todos los módulos funcionan de punta a punta | [Sitio](https://josmart04.github.io/EquipoA_ErnestoInvestingAI/); [auditoría del sitio publicado](../web/S15_auditoria_sitio_publicado.md) en todas las páginas, modos, idiomas y anchos, con las rutas del P04; E2E de cada módulo en la CI |
| Repositorio y Actions | 15 % | Público, historial claro, Pages y Actions funcionando, QA en verde, README propio | Un PR por bloque con sus ID de tarea; [workflows explicados](../../README.md#automatización-con-github-actions); QA en verde |
| Arquitectura y código | 20 % | Módulos nuevos propios, explicados en el IDE, con pruebas | Módulo [Cómo funciona](../prototipos/S15_como_funciona/README.md) con análisis de tareas, prototipo y pruebas; [cómo extender el sistema](../../README.md#cómo-extender-el-sistema). La explicación en el IDE va en el video |
| Aplicación de los temas del curso | 20 % | Temas T03–T14 visibles y con evidencia | [Mapa de temas](../curso/S15_temas_T03_T14.md) |
| Video | 15 % | Estructura, duración, resolución y audio claros; los alumnos hablan y operan la web | Pendiente (equipo) |
| Informe final | 10 % | Completo, con mediciones antes/después y declaración de IA | [Informe final](../informe/S15_EquipoA_Informe_Final.pdf): arquitectura, cambios propios, evaluación, mediciones, módulo nuevo, temas, despliegue, limitaciones y uso de IA |

## Lista corta de revisión de avances W14

La lista del docente para revisar el avance en vivo. Su regla: lo que no se puede mostrar en vivo cuenta como «No».

| N.º | Qué se revisa | Resultado | Qué mostrar |
|---|---|---|---|
| 1 | Sitio publicado y repositorio propio; commit de partida y crédito | Sí | La URL y el historial; `w15-antes` y los créditos del [README](../../README.md#proyecto-final-semana-15) |
| 2 | Bloques completos: mercado, vigilancia, modelos, recomendaciones, cartera, operación, cuenta | Sí | Un módulo de cada bloque de la barra lateral ([módulos](../../README.md#módulos)) |
| 3 | Estados de carga, vacío y error; «simulado» siempre visible | Sí | Un activo inexistente (`activo.html?t=XXXX`); la franja «SIMULACIÓN» en Trading |
| 4 | Modelo conceptual: diagrama de clases y tabla de objetos | Sí | [docs/modelo-conceptual/](../modelo-conceptual/) |
| 5 | Glosario aplicado; caso «30 sesiones» | Sí | «Regresión a 30 sesiones» en el menú y en `locales/*.json`; [glosario](../modelo-conceptual/glosario.md) |
| 6 | Matriz de Norman de 5 conceptos; modelo mental con evidencia o «sin evidencia» | Sí | [norman.md](../modelo-conceptual/norman.md) |
| 7 | URL propia en al menos 4 módulos; Atrás, Adelante, recarga y enlace compartido | Sí | Cambiar de activo y pulsar Atrás; [mapa de rutas](../web/README.md) |
| 8 | Título único, foco al encabezado, ruta inválida con salida, migas | Sí | Escribir una ruta inexistente: [404](https://josmart04.github.io/EquipoA_ErnestoInvestingAI/no-existe.html) |
| 9 | Adaptable a 360–375, 768 y 1366 px sin desborde | Sí | DevTools a tres anchos; el barrido de la evaluación mide 0 px de desborde |
| 10 | Mediciones CLS y LCP antes y después (3 repeticiones, mediana); CLS ≤ 0,10 en las 3 peores páginas | Sí | [docs/rendimiento/](../rendimiento/README.md) e [informe final](../informe/S15_EquipoA_Informe_Final.pdf), sección 4 |
| 11 | Dos aceleradores con alternativa visible y teclado; ayuda con atajos | Sí | Tecla B (buscador) y «?» (lista de atajos); menú «⋯» de las filas |
| 12 | Idiomas (es-PE, en-US, ar-EG), accesibilidad e incertidumbre; real y sintético declarados; IA declarada | Sí | Cambiar a `ar-EG`; aviso de cada modo; [bitácora de prompts](../../PROMPTS_USADOS.md) |
| 13 | Pages activo, Actions habilitadas y QA en verde | Sí | Pestaña [Actions](https://github.com/JosMart04/EquipoA_ErnestoInvestingAI/actions) |

Bonificación PWA: sí. La app se instala desde Chrome o Edge, o con «Agregar a la pantalla de inicio» en iPhone.
