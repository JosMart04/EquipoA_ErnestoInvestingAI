# Análisis de tareas: módulo «Cómo funciona» (Proyecto final, Semana 15, línea C)

Análisis jerárquico de tareas (HTA) del módulo nuevo del proyecto final (T-134). Lo hizo Claude Code (Opus 5.5) a
pedido del Equipo A el 7-dic-2026 (decisión D-31) y el equipo lo revisa. **No se observó a personas**: las tareas salen
de la guía del Lab 15 (que pide explicar «Actions calcula, Pages publica, el navegador lee los JSON»), de la rúbrica
(arquitectura y temas del curso) y de las preguntas que el sitio no respondía en un solo lugar. Confirmarlas con
usuarios queda pendiente (ver [Limitaciones](#limitaciones)).

## Para quién

| Usuario | Qué necesita | Dónde lo usa |
|---|---|---|
| Estudiante que usa el sitio | Saber si puede confiar en las cifras: de dónde salen y qué tan recientes son | Escritorio y celular |
| Docente que evalúa el proyecto | Ver la arquitectura funcionando y llegar a la evidencia (workflows, JSON, contrato) | Escritorio |
| Integrante que expone en el video | Explicar el flujo en orden, en vivo, sin abrir el código | Escritorio, a 1080p |

Con teclado, con lector de pantalla, en claro y en oscuro, y en los 13 idiomas del sitio.

## Objetivo y plan

**0. Entender cómo funciona Ernesto Investing AI: de dónde salen los datos, qué tan recientes son y dónde comprobarlo.**

*Plan 0:* hacer 1. Después, 2 y 3 en cualquier orden. 4 solo tiene sentido en Reales · Yahoo. 5 cuando haga falta
comprobar algo en la fuente. Se puede salir en cualquier paso.

| N.º | Tarea | Subtareas | Lo que la pantalla ofrece |
|---|---|---|---|
| 1 | Entender de dónde salen los datos | 1.1 Llegar a la página (barra lateral → Cuenta → «Cómo funciona», buscador con la tecla B o voz «ir a cómo funciona»). 1.2 Recorrer el flujo en orden: se generan los datos → se valida el contrato → se publica → el navegador lee y dibuja. 1.3 Reconocer el modo en uso y la carpeta que lee (`data/` o `data_real/`) | Lista ordenada de cuatro pasos, cada uno con dónde corre (Python en GitHub Actions, GitHub Pages o tu navegador). El paso 1 cambia con el modo |
| 2 | Comprobar qué tan recientes son | 2.1 Leer la fecha de corte del modo en uso. 2.2 En Reales · Yahoo, leer cuándo se generó, la antigüedad en días hábiles y el estado («Al día» o «Desactualizado», con palabra y símbolo). 2.3 Compararla con la del otro modo | Dos bloques, DataLab y Reales · Yahoo, con el modo en uso marcado. Todo sale de `13_patrones_y_parametros.json` y de `data_real/meta.json` |
| 3 | Saber qué corre en Python y qué en el navegador | 3.1 Leer qué tarea se hace dónde. 3.2 Ver con qué bibliotecas y versiones | Tabla «Qué se ejecuta dónde»; las versiones de Python salen de `meta.json` |
| 4 | Ver los cortes mensuales | 4.1 Ver cuántos cortes hay y cuál es el último. 4.2 Elegir un corte y abrir Clasificación con él | Lista de cortes leída de `data_real/cortes/index.json`; en Reales · Yahoo, cada corte abre Clasificación con ese corte |
| 5 | Ir a la fuente | 5.1 Abrir un workflow (`actualizar-datos.yml`, `qa.yml`). 5.2 Ver el estado de la última ejecución. 5.3 Abrir el contrato de datos y los JSON del modo | Enlaces a GitHub, con aviso de pestaña nueva. Estado de la última ejecución leído de la API pública de GitHub; si no responde, un enlace a la pestaña Actions |

## Decisiones que salen del análisis

- **Una sola página, en el bloque Cuenta, junto a «Acerca de».** Es una pantalla de apoyo: no se usa a diario, pero
  responde «¿puedo confiar en esto?» (tarea 2) sin leer el README.
- **El flujo es una lista ordenada, no una imagen.** La tarea 1.2 es secuencial; una lista `<ol>` la lee igual un lector
  de pantalla, y el diagrama se dibuja con CSS encima de esa lista.
- **Ninguna cifra escrita a mano.** El número de activos y de modelos, las fechas, las versiones y los cortes se leen de
  los JSON del contrato. El texto solo dice qué significa cada cifra.
- **Mejora progresiva para la tarea 5.2.** El estado de los workflows depende de una API externa. Si no responde (sin
  conexión, límite de consultas), la página sigue completa y ofrece el enlace a Actions. El service worker no la guarda
  en caché.
- **Estados de carga, vacío y error** en cada bloque que depende de un archivo opcional (`meta.json`, el índice de
  cortes, la API de GitHub).

## Limitaciones

- Las tareas no se validaron con personas. Si la página responde lo que el estudiante y el docente preguntan solo lo
  confirma una prueba con usuarios (por ejemplo, pedir «¿de qué fecha son los datos?» y medir si lo encuentran).
- La consulta a GitHub no usa token: la API pública admite un número limitado de consultas por hora y por dirección IP.
