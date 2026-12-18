import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Packer,
  PageNumber,
  Paragraph,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TextRun,
  WidthType,
  convertMillimetersToTwip as mm,
} from "docx";
import { PALETA as c, PROPUESTA } from "@/config/documentoFinal";
import type {
  DocumentoFinal,
  SeccionDocumento,
} from "@/models/DocumentoFinal/DocumentoFinal";
import { tarjetasDocumento, tramosGantt } from "./presentacion";

const hex = (s: string) => s.slice(1);
const borde = { style: BorderStyle.SINGLE, size: 4, color: hex(c.borde) };
const titulo = (text: string) =>
  new Paragraph({
    keepNext: true,
    spacing: { before: 220, after: 100 },
    children: [
      new TextRun({ text, color: hex(c.secundario), bold: true, size: 19 }),
    ],
  });
const ancho = mm(170);
function tabla(rows: TableRow[], columnas: number[]) {
  return new Table({
    rows,
    width: { size: ancho, type: WidthType.DXA },
    layout: TableLayoutType.FIXED,
    columnWidths: columnas.map((p) => Math.round((ancho * p) / 100)),
    margins: { left: 65, right: 65, top: 65, bottom: 65 },
    borders: {
      top: borde,
      bottom: borde,
      left: borde,
      right: borde,
      insideHorizontal: borde,
      insideVertical: borde,
    },
  });
}
interface Estilo {
  fondo?: string;
  color?: string;
  negrita?: boolean;
  centro?: boolean;
  cabecera?: boolean;
  pie?: boolean;
  span?: number;
  unir?: boolean;
}
function fila(valores: string[], estilo: Estilo = {}) {
  return new TableRow({
    cantSplit: true,
    tableHeader: !!estilo.cabecera,
    children: valores.map(
      (v, i) =>
        new TableCell({
          columnSpan: estilo.span ?? 1,
          shading: {
            fill: hex(v ? (estilo.fondo ?? c.superficie) : c.superficie),
          },
          children: [
            new Paragraph({
              keepNext: !!estilo.cabecera || !!estilo.unir,
              alignment: estilo.centro
                ? AlignmentType.CENTER
                : i
                  ? AlignmentType.RIGHT
                  : AlignmentType.LEFT,
              children: v.split("\n").map(
                (text, j) =>
                  new TextRun({
                    text,
                    break: j ? 1 : 0,
                    bold: !!estilo.negrita || j === 1,
                    size: estilo.centro ? 16 : 18,
                    color: hex(
                      estilo.pie && i === 3
                        ? c.primario
                        : (estilo.color ?? c.texto),
                    ),
                  }),
              ),
            }),
          ],
        }),
    ),
  });
}

function contenido(s: SeccionDocumento, modelo: DocumentoFinal) {
  const bloques: (Paragraph | Table)[] = [titulo(s.titulo)];
  if (s.id === "resumen")
    tarjetasDocumento(modelo).forEach((grupo, i) => {
      const tarjetas = tabla(
        [
          fila(
            grupo.map((t) =>
              [t.etiqueta, t.valor, t.detalle].filter(Boolean).join("\n"),
            ),
            { fondo: c.fondo, centro: true },
          ),
        ],
        [25, 25, 25, 25],
      );
      if (i === 0) bloques.unshift(tarjetas);
      else bloques.push(tarjetas);
    });
  if (s.tabla) {
    const { columnas, filas, pie } = s.tabla;
    const rows = [
      fila(columnas, { cabecera: true, fondo: c.fondo, negrita: true }),
      ...filas.map((r) =>
        fila(r.valores, { color: r.atenuada ? c.atenuado : c.texto }),
      ),
    ];
    if (pie) rows.push(fila(pie, { fondo: c.fondo, negrita: true, pie: true }));
    bloques.push(tabla(rows, [39, 22, 16, 23]));
  }
  if (s.id === "cronograma")
    for (const tramo of tramosGantt(modelo)) {
      const { meses, semanas, filas } = tramo;
      bloques.push(
        new Paragraph({
          keepNext: true,
          children: [new TextRun({ text: "", size: 6 })],
        }),
      );
      bloques.push(
        tabla(
          [
            fila(meses, {
              centro: true,
              fondo: c.fondo,
              span: semanas.length / meses.length,
              unir: true,
            }),
            fila(
              semanas.map((n) => "S" + n),
              { centro: true, fondo: c.fondo, unir: true },
            ),
            ...filas.map((f, i) =>
              fila(f.valores, {
                centro: true,
                fondo: f.color,
                color: f.tinta,
                unir: i < filas.length - 1,
              }),
            ),
          ],
          semanas.map(() => 100 / semanas.length),
        ),
      );
    }
  for (const texto of s.texto)
    for (const text of texto.split(/\r?\n/)) {
      bloques.push(
        new Paragraph({
          text,
          shading: { fill: hex(c.fondo) },
          spacing: { after: 60 },
        }),
      );
    }
  return bloques;
}

export function generar(modelo: DocumentoFinal) {
  const margen = mm(20);
  const documento = new Document({
    title: modelo.cabecera.titulo,
    styles: {
      default: {
        document: { run: { font: "Arial", size: 19, color: hex(c.texto) } },
      },
    },
    sections: [
      {
        properties: {
          page: {
            size: { width: mm(210), height: mm(297) },
            margin: {
              top: margen,
              right: margen,
              bottom: margen,
              left: margen,
            },
          },
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    children: [
                      "Página ",
                      PageNumber.CURRENT,
                      " de ",
                      PageNumber.TOTAL_PAGES,
                    ],
                  }),
                ],
              }),
            ],
          }),
        },
        children: [
          new Paragraph({
            keepNext: true,
            children: [
              new TextRun({
                text: PROPUESTA,
                size: 17,
                bold: true,
                color: hex(c.primario),
                shading: { fill: hex(c.suave) },
              }),
            ],
          }),
          new Paragraph({
            keepNext: true,
            spacing: { before: 100, after: 100 },
            children: [
              new TextRun({
                text: modelo.cabecera.titulo,
                bold: true,
                size: 36,
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 180 },
            children: [
              new TextRun({ text: modelo.meta, color: hex(c.secundario) }),
            ],
          }),
          ...modelo.secciones.flatMap((s) => contenido(s, modelo)),
        ],
      },
    ],
  });
  return Packer.toBlob(documento);
}
