// tools/informe/docx_comun.cjs — piezas comunes de los documentos Word del equipo, con el estilo del informe de la
// Semana 13 (Times New Roman, títulos granate, A4): párrafos, títulos, viñetas, enlaces, figuras y tablas numeradas,
// bloques de código y la lectura de CSV. La usan generar_final.cjs (Semana 14) y generar_informe_s15.cjs (Semana 15).
// Requiere el paquete npm «docx» (fuera del repo; pásalo con NODE_PATH).
const fs = require("fs"), path = require("path");
const { Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell, WidthType, ShadingType, ImageRun,
  LevelFormat, BorderStyle, ExternalHyperlink } = require("docx");

/** Crea un juego de piezas con sus propios contadores de figuras y tablas. RAIZ: la raíz del repositorio. */
module.exports = function crear(RAIZ) {
  const leerTxt = p => fs.readFileSync(path.join(RAIZ, p), "utf8");
  const leer = p => JSON.parse(leerTxt(p));
  const existe = p => fs.existsSync(path.join(RAIZ, p));

  /* ── Datos ── */
  function csv(p) {
    const [cab, ...filas] = leerTxt(p).replace(/^﻿/, "").trim().split(/\r?\n/);
    const col = cab.split(","), partir = l => { const out = []; let a = "", q = false; for (const ch of l) { if (ch === '"') q = !q; else if (ch === "," && !q) { out.push(a); a = ""; } else a += ch; } out.push(a); return out; };
    return filas.map(l => Object.fromEntries(partir(l).map((v, i) => [col[i], v])));
  }
  const mediana = a => { const o = a.slice().sort((x, y) => x - y), m = o.length >> 1; return o.length ? (o.length % 2 ? o[m] : (o[m - 1] + o[m]) / 2) : NaN; };
  // Cifras con la convención del español escrito («es»): coma decimal y sin separador en las de cuatro dígitos (1540 ms,
  // 2,5 s, −1,3 %), igual que el texto del informe. Con «es-PE», Intl usa punto decimal y coma de miles (1,540 ms), y el
  // documento mezclaba las dos convenciones (auditoría de T-137).
  const n = (x, d = 3) => Number(x).toLocaleString("es", { minimumFractionDigits: d, maximumFractionDigits: d });
  const ent = x => Number(x).toLocaleString("es");
  const lista = xs => new Intl.ListFormat("es", { type: "conjunction" }).format(xs);

  /* ── Estilo ── */
  const GRANATE = "771A23", FUENTE = "Times New Roman", ANCHO = 9461;
  const run = (t, o = {}) => new TextRun(Object.assign({ text: t, font: FUENTE, size: 22 }, o));
  // Una parte es texto con formato ([texto, opciones]), texto o un objeto de docx (un enlace) que pasa tal cual
  const partes = xs => xs.map(x => (Array.isArray(x) ? run(x[0], x[1]) : typeof x === "string" ? run(x) : x));
  const op = o => Object.assign({ __op: true }, o);
  function p(...xs) {
    const o = xs.length && xs[xs.length - 1] && xs[xs.length - 1].__op ? xs.pop() : {};
    return new Paragraph({ alignment: o.centro ? AlignmentType.CENTER : AlignmentType.JUSTIFIED, spacing: { after: o.after ?? 100, line: 264 },
      keepNext: !!o.keepNext, children: partes(xs) });
  }
  const h1 = t => new Paragraph({ heading: HeadingLevel.HEADING_1, keepNext: true, spacing: { before: 280, after: 120 }, children: [run(t, { size: 30, bold: true, color: GRANATE })] });
  const h2 = t => new Paragraph({ heading: HeadingLevel.HEADING_2, keepNext: true, spacing: { before: 180, after: 80 }, children: [run(t, { size: 24, bold: true, color: GRANATE })] });
  const vineta = (...xs) => new Paragraph({ numbering: { reference: "vinetas", level: 0 }, alignment: AlignmentType.JUSTIFIED, spacing: { after: 50, line: 252 }, children: partes(xs) });
  const enlace = (t, url, o = {}) => new ExternalHyperlink({ link: url, children: [run(t, Object.assign({ color: "0B4F9C", underline: {} }, o))] });
  /** Bloque de código: una línea por párrafo, en Consolas y con fondo gris claro. */
  const codigo = texto => texto.replace(/\s+$/, "").split(/\r?\n/).map((l, i, todas) => new Paragraph({
    shading: { type: ShadingType.CLEAR, color: "auto", fill: "F3F3F3" }, keepLines: true, keepNext: i < todas.length - 1,
    spacing: { after: i === todas.length - 1 ? 140 : 0, line: 228 }, indent: { left: 120 },
    children: [new TextRun({ text: l || " ", font: "Consolas", size: 16 })] }));

  let nFig = 0, nTab = 0;
  const pngDims = b => ({ w: b.readUInt32BE(16), h: b.readUInt32BE(20) });
  const pie = (tipo, k, t) => [run(`${tipo} ${k}. `, { bold: true, size: 18 }), run(t, { italics: true, size: 18 })];
  function figura(rel, anchoPx, texto) {
    if (!existe(rel)) return [p([`[Falta la figura ${rel}]`, { italics: true }])];
    const datos = fs.readFileSync(path.join(RAIZ, rel)), d = pngDims(datos);
    const ancho = Math.min(anchoPx, 620), alto = Math.round(ancho * d.h / d.w), maxAlto = 820, f = alto > maxAlto ? maxAlto / alto : 1;
    nFig++;
    return [new Paragraph({ alignment: AlignmentType.CENTER, keepNext: true, spacing: { before: 60, after: 40 },
        children: [new ImageRun({ type: "png", data: datos, transformation: { width: Math.round(ancho * f), height: Math.round(alto * f) } })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 140 }, children: pie("Figura", nFig, texto) })];
  }
  function figuras(lista, texto) {
    const presentes = lista.filter(([rel]) => existe(rel));
    if (!presentes.length) return [];
    nFig++;
    const anchoCelda = Math.floor(ANCHO / presentes.length), sinBorde = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
    const celdas = presentes.map(([rel, anchoPx, rotulo]) => {
      const datos = fs.readFileSync(path.join(RAIZ, rel)), d = pngDims(datos);
      return new TableCell({ width: { size: anchoCelda, type: WidthType.DXA }, borders: { top: sinBorde, bottom: sinBorde, left: sinBorde, right: sinBorde },
        children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new ImageRun({ type: "png", data: datos, transformation: { width: anchoPx, height: Math.round(anchoPx * d.h / d.w) } })] }),
          new Paragraph({ alignment: AlignmentType.CENTER, children: [run(rotulo, { size: 18, bold: true })] })] });
    });
    return [new Table({ width: { size: ANCHO, type: WidthType.DXA }, columnWidths: presentes.map(() => anchoCelda), rows: [new TableRow({ children: celdas })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 40, after: 140 }, children: pie("Figura", nFig, texto) })];
  }
  function tabla(titulo, cab, filas, anchos) {
    nTab++;
    const total = anchos.reduce((a, b) => a + b, 0), w = anchos.map(a => Math.floor(ANCHO * a / total));
    const borde = { style: BorderStyle.SINGLE, size: 4, color: "999999" }, bordes = { top: borde, bottom: borde, left: borde, right: borde };
    const celda = (t, i, cabecera) => new TableCell({ width: { size: w[i], type: WidthType.DXA }, borders: bordes,
      shading: cabecera ? { type: ShadingType.CLEAR, color: "auto", fill: "F2E6E7" } : undefined, margins: { top: 40, bottom: 40, left: 80, right: 80 },
      // Una celda puede ser texto o una lista de partes (texto y enlaces)
      children: [new Paragraph({ children: Array.isArray(t) ? t.map(x => (typeof x === "string" ? run(x, { size: 18 }) : x)) : [run(String(t), { size: 18, bold: !!cabecera })] })] });
    return [new Paragraph({ keepNext: true, spacing: { before: 100, after: 60 }, children: pie("Tabla", nTab, titulo) }),
      new Table({ width: { size: ANCHO, type: WidthType.DXA }, columnWidths: w, rows: [new TableRow({ tableHeader: true, children: cab.map((c, i) => celda(c, i, true)) }),
        ...filas.map(f => new TableRow({ children: f.map((c, i) => celda(c, i, false)) }))] }),
      new Paragraph({ spacing: { after: 120 }, children: [] })];
  }

  const numeracion = { config: [{ reference: "vinetas", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 400, hanging: 260 } } } }] }] };
  const estilos = { default: { document: { run: { font: FUENTE, size: 22 } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FUENTE, size: 30, bold: true, color: GRANATE }, paragraph: { spacing: { before: 280, after: 120 }, keepNext: true, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FUENTE, size: 24, bold: true, color: GRANATE }, paragraph: { spacing: { before: 180, after: 80 }, keepNext: true, outlineLevel: 1 } }] };
  const pagina = { size: { width: 11906, height: 16838 }, margin: { top: 1417, bottom: 1417, left: 1701, right: 1134 } };

  return { leerTxt, leer, existe, csv, mediana, n, ent, lista, GRANATE, run, p, op, h1, h2, vineta, enlace, codigo, figura, figuras, tabla,
    numeracion, estilos, pagina, reiniciarTablas: () => { nTab = 0; }, contadores: () => ({ figuras: nFig, tablas: nTab }) };
};
