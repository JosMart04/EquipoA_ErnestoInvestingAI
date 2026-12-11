# Videos del equipo

## Proyecto final (Semana 15): videos de exposición

Tres videos públicos en YouTube, con la PPT y el guion de voz. La duración y la resolución de cada uno, y la tabla de
lo que cubre cada parte, están en la [entrega del proyecto final](../entrega/README.md#videos-ppt-y-guion), que las lee
de [`S15_videos_youtube.csv`](../entrega/S15_videos_youtube.csv).

- **Parte 1, presentación y demo del sitio:** <https://youtu.be/qLuWVvirhCY>
- **Parte 2, arquitectura y código:** <https://youtu.be/pqJ_A8JQRkQ>
- **Parte 3, despliegue y temas del curso:** <https://youtu.be/tgeDHG-OlbE>
- **Guion de voz por integrante:** [`S15_EquipoA_Guion_Voz_Video.pdf`](S15_EquipoA_Guion_Voz_Video.pdf). Según el guion,
  cada integrante grabó su propia voz, y las imágenes del sitio, del código, de GitHub y de las láminas se montaron en la
  edición.
- **PPT:** [.pdf](../entrega/S15_EquipoA_Presentacion.pdf) y [.pptx](../entrega/S15_EquipoA_Presentacion.pptx).

## Semana 14: video de 3 minutos y verificación de entregables (Spec W14 G.7)

### Video (entregable 8)

- **Carpeta en Google Drive:** https://drive.google.com/drive/folders/1lRqhANUvznp3mICN_ExrVjgyMNTeDrbO
- **Con voz (2:51):** https://drive.google.com/file/d/1mDSwScJwRRTBg-mJsQdU9VqDvcRd-VOr/view
- **Sin voz, con subtítulos (2:51):** https://drive.google.com/file/d/1qi8CSYVKSwJZmd5FyLoBXKJ80IJvnjF8/view
- **Guion con tiempos:** [`S14_EquipoA_Video_Guion.md`](S14_EquipoA_Video_Guion.md)
- **Subtítulos:** [`S14_EquipoA_Video_Demo_subtitulos.srt`](S14_EquipoA_Video_Demo_subtitulos.srt)

| Tiempo | Parte | Qué se ve |
|---|---|---|
| 0:00 | Presentación | Proyecto, equipo y las cinco cosas que se van a mostrar |
| 0:16 | 1 · URL | Al elegir NVDA la URL pasa a `?t=NVDA`; «3 meses» agrega `&rango=3m`; «Copiar enlace»; un enlace abre el Comparador con NVDA, AAPL y SPY |
| 0:52 | 2 · Atrás | En Detalle de activo: NVDA → AAPL → TSLA; Atrás, Atrás y Adelante sin recargar; ruta inválida `?t=XYZ` con salida |
| 1:21 | 3 · Acelerador | B abre el buscador y lleva a Backtesting; «?» muestra los atajos; G + C lleva a Clasificación |
| 1:48 | 4 · RTL | Árabe y hebreo, de derecha a izquierda; vuelta a español |
| 2:10 | 5 · Móvil | 390 × 844 px: cajón «Módulos», Trading, confirmación con «SIMULACIÓN» y Atrás |
| 2:39 | Cierre | Repositorio, sitio y commit de partida |

Se grabó el sitio publicado en GitHub Pages con un navegador automatizado (Playwright con Microsoft Edge). La barra de
direcciones de arriba se agregó al editar, con la URL real de cada momento, y se pone amarilla cuando la URL cambia. La
narración es una voz sintética (`es-PE-CamilaNeural`); está declarado en [`docs/ia/DECLARACION_USO_IA.md`](../ia/DECLARACION_USO_IA.md).

### Verificación de los nueve entregables (4-dic-2026)

| N.° | Entregable | Formato | Estado | Dónde está |
|---|---|---|---|---|
| 1 | Repositorio y sitio publicado, con commit de partida | URL | Cumple | README, «Versión final»: commit `5619db6`, etiqueta `w14-antes` |
| 2 | Documento final con modelo conceptual, glosario y capturas antes/después | .docx y .pdf | Cumple | [`docs/informe/S14_EquipoA_Documento_Final.pdf`](../informe/S14_EquipoA_Documento_Final.pdf). Se completaron las líneas «Repositorio» y «Sitio publicado», que estaban vacías |
| 3 | Mediciones antes/después (CLS, LCP, desborde, rutas probadas) | .csv | Cumple | [`docs/rendimiento/`](../rendimiento/) (162 filas) y [`docs/web/`](../web/) (56 rutas) |
| 4 | Pruebas con personas o declaración de que no se hicieron | .md | Cumple | [`docs/pruebas-personas.md`](../pruebas-personas.md) |
| 5 | Notebook de análisis ejecutado | .ipynb | Cumple | [`notebooks/S14_EquipoA_rendimiento_antes_despues.ipynb`](../../notebooks/S14_EquipoA_rendimiento_antes_despues.ipynb) |
| 6 | UML: clases, componentes, secuencia, actividades, casos de uso | .puml y .png | Cumple | [`docs/uml/`](../uml/) y [`docs/modelo-conceptual/`](../modelo-conceptual/) |
| 7 | Checklist de ajuste final llenada | .docx o .pdf | Cumple | [`docs/informe/S14_EquipoA_Checklist_Ajuste_Final.pdf`](../informe/S14_EquipoA_Checklist_Ajuste_Final.pdf); la fila del video pasó a «Cumple» |
| 8 | Video de 3 minutos: URL, Atrás, móvil, RTL y un acelerador | enlace | Cumple | Google Drive (arriba) |
| 9 | Bitácora de prompts y declaración de uso de IA | .md | Cumple | [`PROMPTS_USADOS.md`](../../PROMPTS_USADOS.md), [`docs/ia/BITACORA.md`](../ia/BITACORA.md) y [`docs/ia/DECLARACION_USO_IA.md`](../ia/DECLARACION_USO_IA.md) |
