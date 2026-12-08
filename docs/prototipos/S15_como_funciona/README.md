# Prototipo: módulo «Cómo funciona» (Proyecto final, Semana 15, línea C)

> **Prototipo generado con IA, no con Figma Make.** Lo generó Claude Code (Opus 5.5) como HTML estático el 8-dic-2026,
> por decisión de Josué (7-dic: «El prototipo puede ser un artefacto generado por ti. O sin figma make, haces el código,
> elige lo que sea conveniente»). Se eligió HTML porque usa la hoja de estilos única del sitio: el prototipo se pasa a
> código sin traducir estilos y sin una herramienta más. El equipo lo revisó antes de programar.

- **Análisis de tareas (HTA):** [`tareas.md`](tareas.md).
- **Prototipo:** [`prototipo.html`](prototipo.html). Ábrelo desde el servidor del sitio (`python -m http.server`) para
  que cargue `css/styles.css`. Arriba, un selector cambia entre los estados: con datos, cargando, sin datos reales ni
  cortes, y error (sin red).
- **Módulo programado:** [`como-funciona.html`](../../../como-funciona.html) y [`js/como-funciona.js`](../../../js/como-funciona.js).

## Pantalla y estados

Una sola pantalla, en el bloque Cuenta de la barra lateral, junto a «Acerca de». Cinco bloques, en el orden de las tareas:

| Bloque | Tarea | Con datos | Cargando | Vacío | Error |
|---|---|---|---|---|---|
| El recorrido de los datos | 1 | Cuatro pasos numerados; el paso 1 cambia con el modo | Brillo de carga en su sitio | — (siempre hay un modo) | Mensaje del núcleo con «Reintentar» |
| Qué tan recientes son los datos | 2 | DataLab y Reales · Yahoo lado a lado, el modo en uso marcado | Brillo | «Aún no hay datos reales publicados» | Igual que vacío: el sitio sigue con DataLab |
| Qué se ejecuta dónde | 3 | Tabla tarea · dónde · con qué | Brillo | Versiones «—» si no hay `meta.json` | — |
| Cortes mensuales | 4 | Lista de cortes; en Reales · Yahoo, cada uno abre Clasificación | Brillo | «Aún no hay cortes publicados» | Igual que vacío |
| Ve a la fuente | 5 | Enlaces y estado de la última ejecución de cada workflow | «Consultando GitHub…» | — | «No se pudo consultar GitHub ahora» y enlace a Actions |

## Lista de aceptación (prompt P03), revisada contra el prototipo antes de programar

| Criterio | Cómo se cumple | Revisado |
|---|---|---|
| Reutiliza el estilo de la línea base (una sola hoja) | `prototipo.html` enlaza `css/styles.css`; los estilos nuevos (`.flujo`, `.cf-*`) se agregaron a esa hoja | Sí |
| Estados de carga, vacío y error | Ver la tabla de arriba y el selector de estado del prototipo | Sí |
| Textos en es-PE | Todo el prototipo; el módulo usa i18n en los 13 idiomas | Sí |
| Controles con colores pastel distintos por tipo, fondo claro | Chips pastel por dónde corre (Python · GitHub Actions, GitHub Pages, tu navegador) y botones pastel para ir a un corte; en oscuro, tonos oscuros del mismo color | Sí |
| Contraste ≥ 4,5:1 | Texto de los chips medido en claro y en oscuro; el resto usa las variables del sitio | Sí (axe en la E2E) |
| Foco visible | El anillo de foco del sitio en enlaces y botones | Sí |
| Objetivos de al menos 24 px (WCAG 2.5.8) | Botones con alto mínimo del sitio (2,25rem) y enlaces de lista | Sí |
| El color nunca es el único indicador | Cada chip dice su texto; los estados dicen «Al día», «Desactualizado», «Correcta», «Falló» o «En curso» con su símbolo | Sí |
| Clasificación solo SUBE o BAJA con palabra y símbolo | La pantalla no muestra clasificaciones | No aplica |
| Ninguna cifra escrita a mano | Los huecos «‹…›» del prototipo los llena el módulo desde los JSON | Sí |

## Cómo se pasó a código (receta de P04)

1. **Datos:** no hizo falta un JSON nuevo ni cambiar el contrato. El módulo lee `13_patrones_y_parametros.json`
   (fechas de DataLab), `data_real/meta.json` (frescura y versiones), `01`, `05` y `06` (número de activos y de
   modelos) y `data_real/cortes/index.json`.
2. **Página:** `como-funciona.html`, con el patrón de `clasificacion.html` (núcleo al inicio del `<body>`, hueco del
   aviso, contenedores con alto reservado).
3. **Lógica:** `js/como-funciona.js`, con un modelo de vista puro (exportado para las pruebas) y el pintado.
4. **Registro:** `NAVEGACION` de `js/common.js` (bloque Cuenta), `sw.js` (página y código), la voz, el buscador y las
   herramientas de medición y capturas.
5. **Textos:** claves `como.*` en es-PE y en-US, y en los otros 11 idiomas con `tools/i18n/fusionar.mjs`.
6. **Pruebas:** `tests/unit/como-funciona.test.mjs` (modelo de vista, sin cifras fijas) y `tests/e2e/como-funciona.spec.mjs`
   (los dos modos, el cambio de modo, un corte que abre Clasificación, en-US y ar-EG, y la API de GitHub simulada: correcta,
   en curso, fallida y sin responder). axe la revisa en `tests/a11y/`, como al resto de las páginas de apoyo.

### Lo que cambió al programarlo

- **Última ejecución de cada workflow:** el prototipo la mostraba como «nombre: estado». En el sitio es una lista de
  definiciones (workflow → estado), igual que la frescura, porque armar «nombre» + «:» a mano no sirve en todos los
  idiomas (en francés, por ejemplo, va un espacio antes de los dos puntos).
- **Una consulta a GitHub por visita:** la página se repinta al cambiar de idioma, de modo o de corte, pero reutiliza la
  respuesta (la API sin token admite 60 consultas por hora).
- **El recorrido describe la publicación vigente:** el número de modelos se lee de la raíz de `data_real/`, aunque la
  persona haya elegido un corte histórico en Clasificación.

## Prompt equivalente para Figma Make

El equipo no usó Figma Make en este módulo. Para quien quiera rehacer el prototipo ahí, este es el prompt que describe
la misma pantalla:

```text
Diseña una pantalla web «Cómo funciona» para «Ernesto Investing AI», un sitio educativo de inversión simulada, en
español de Perú, fondo claro. Barra lateral a la izquierda (bloque «Cuenta», junto a «Acerca de») y contenido en
tarjetas. Bloques, en este orden:
1) «El recorrido de los datos»: lista numerada de cuatro pasos (se generan los datos; se valida el contrato; se publica;
   tu navegador lee y dibuja). Cada paso lleva una etiqueta pastel con dónde corre: «Python · GitHub Actions»
   (amarillo pastel), «GitHub Pages» (verde pastel), «JavaScript · tu navegador» (azul pastel). En escritorio, los
   cuatro pasos en fila con flechas; en el celular, en columna.
2) «Qué tan recientes son los datos»: dos bloques lado a lado, DataLab y Reales · Yahoo, con fecha de corte, fecha de
   generación, antigüedad en días hábiles y estado («✓ Al día» o «⚠ Desactualizado»). El modo en uso, con borde azul.
3) «Qué se ejecuta dónde»: tabla de tres columnas (tarea, dónde, con qué).
4) «Cortes mensuales»: botones lila pastel, uno por corte, «Ver <fecha> en Clasificación».
5) «Ve a la fuente»: enlaces a los workflows, a Actions y al contrato de datos, y el estado de la última ejecución
   («✓ Correcta», «✗ Falló», «… En curso»).
Estados: cargando (brillo en el lugar de cada bloque), vacío («Aún no hay datos reales publicados») y error («No se pudo
consultar GitHub ahora», con enlace a Actions). Criterios: contraste ≥ 4,5:1, foco visible, objetivos de 24 px o más
y el color nunca como único indicador. No inventes cifras: deja huecos para fechas, versiones y conteos.
```
