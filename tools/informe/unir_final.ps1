# tools/informe/unir_final.ps1 — documento final de la Semana 14 (Spec W14 G.7.2) y checklist (G.7.7), o informe final
# de la Semana 15 (Lab 15, entregable 6), en DOCX y PDF.
# La carátula es la del informe de la Semana 13 (curso, docente e integrantes), abierta como solo lectura: se copia su
# primera página, el subtítulo pasa a «<Titulo> – Semana <Semana>» y se le agrega el cuerpo que genera
# tools/informe/generar_final.cjs o generar_informe_s15.cjs. Word actualiza el índice y exporta el PDF.
# Uso (W14): powershell -File tools/informe/unir_final.ps1 -Cuerpo <cuerpo.docx> -Checklist <checklist.docx>
# Uso (W15): powershell -File tools/informe/unir_final.ps1 -Cuerpo <cuerpo.docx> -Titulo "Informe final del proyecto"
#            -Semana 15 -Salida docs/informe/S15_EquipoA_Informe_Final
param(
  [Parameter(Mandatory = $true)][string]$Cuerpo,
  [string]$Checklist = "",
  [string]$Titulo = "Documento final del proyecto",
  [string]$Semana = "14",
  [string]$Base = "docs/informe/S13_EquipoA_Informe.docx",
  [string]$Salida = "docs/informe/S14_EquipoA_Documento_Final",
  [string]$SalidaChecklist = "docs/informe/S14_EquipoA_Checklist_Ajuste_Final"
)
$ErrorActionPreference = "Stop"
$Base = (Resolve-Path $Base).Path; $Cuerpo = (Resolve-Path $Cuerpo).Path
if ($Checklist) { $Checklist = (Resolve-Path $Checklist).Path }
$Salida = [System.IO.Path]::GetFullPath($Salida); $SalidaChecklist = [System.IO.Path]::GetFullPath($SalidaChecklist)
$word = New-Object -ComObject Word.Application
$word.Visible = $false
$word.DisplayAlerts = 0
try {
  $doc = $word.Documents.Open($Base, $false, $true)
  # Se queda solo la carátula: todo lo que empieza en la página 2 se borra (en la copia en memoria)
  $inicio2 = $doc.GoTo(1, 1, 2).Start
  $doc.Range($inicio2, $doc.Content.End).Delete() | Out-Null
  $buscar = $doc.Content.Find
  # PowerShell 5.1 lee este archivo como ANSI: el guion largo va como [char]0x2013
  $g = [char]0x2013
  # El título va sin tildes en la línea de comandos por la misma razón; si no se encuentra el subtítulo, se avisa
  if (-not $buscar.Execute("Informe del proyecto $g Semana 13", $true, $false, $false, $false, $false, $true, 0, $false, "$Titulo $g Semana $Semana", 2)) {
    throw "No se encontro el subtitulo de la portada en $Base"
  }
  # La carátula ya termina con su salto de página: el cuerpo va en un párrafo nuevo después de él
  $doc.Content.InsertParagraphAfter()
  $doc.Paragraphs.Last.Range.InsertFile($Cuerpo)
  foreach ($toc in $doc.TablesOfContents) { $toc.Update() }
  $doc.SaveAs2($Salida + ".docx", 16)
  $doc.ExportAsFixedFormat($Salida + ".pdf", 17)
  $doc.Close($false)
  if ($Checklist) {
    $chk = $word.Documents.Open($Checklist, $false, $true)
    $chk.SaveAs2($SalidaChecklist + ".docx", 16)
    $chk.ExportAsFixedFormat($SalidaChecklist + ".pdf", 17)
    $chk.Close($false)
    "Listo: $Salida.docx/.pdf y $SalidaChecklist.docx/.pdf"
  } else { "Listo: $Salida.docx/.pdf" }
} finally {
  $word.Quit()
}
