import type {
  FormatoExportacion,
  SeccionExportable,
} from "@/models/DocumentoFinal/DocumentoFinal";

export const SECTIONS_EXPORTABLES: readonly SeccionExportable[] = [
  {
    id: "resumen",
    etiqueta: "Resumen ejecutivo y KPIs",
    titulo: "RESUMEN DE ESFUERZO POR DISCIPLINA",
  },
  {
    id: "perfiles",
    etiqueta: "Desglose de tarifas por rol (PEN)",
    titulo: "PRESUPUESTO POR PERFIL Y TARIFAS",
  },
  {
    id: "cronograma",
    etiqueta: "Cronograma y matriz de fases",
    titulo: "CRONOGRAMA E INVERSIÓN POR FASE",
  },
  {
    id: "supuestos",
    etiqueta: "Supuestos, riesgos y notas IA",
    titulo: "SUPUESTOS Y RIESGOS CLAVE",
  },
];

export const FORMATOS_EXPORTACION: readonly FormatoExportacion[] = [
  {
    id: "pdf",
    etiqueta: "Descargar PDF Ejecutivo",
    extension: "pdf",
    variante: "primary",
  },
  {
    id: "excel",
    etiqueta: "Descargar Excel Detallado (.xlsx)",
    extension: "xlsx",
    variante: "secondary",
  },
  {
    id: "word",
    etiqueta: "Descargar Propuesta Word (.docx)",
    extension: "docx",
    variante: "secondary",
  },
];

export const EXPORTACION_EXCEL_HABILITADA = false;
export const MONEDA = "Soles (PEN)";
export const NOTA_MONEDA = `Presupuesto expresado en ${MONEDA} sin IGV.`;
export const PROPUESTA = "PROPUESTA TÉCNICO-ECONÓMICA";
// TODO producto: confirmar las fuentes y los mensajes de exportación.
export const FUENTES = [
  "base",
  "comunes",
  "especificos",
  "testing",
  "estaticos",
  "soporteIto",
  "riesgos",
  "gestion",
] as const;
export const MENSAJES = {
  vacio: "Selecciona al menos una sección para exportar.",
  excel: "Esta opción está en proceso de creación.",
  pendiente: "En proceso de creación",
  ocupado: "Espera a que termine la descarga.",
  bloqueo: "Revisa las etapas indicadas antes de descargar o finalizar.",
  pdf: "PDF descargado",
  word: "Word descargado",
  listoExcel: "Excel descargado",
  error: "No se pudo generar el archivo.",
  reintentar: "Reintentar",
};
export const PALETA = {
  fondo: "#FAF9FC",
  superficie: "#FFFFFF",
  borde: "#E5E1EE",
  texto: "#1F1B2E",
  secundario: "#5B5670",
  atenuado: "#A8A3B8",
  primario: "#7C3AED",
  suave: "#EDE9FE",
  fases: {
    planificacion: "#F59E0B",
    analisis: "#10B981",
    desarrollo: "#7C3AED",
    certificacion: "#4F46E5",
    cab: "#84CC16",
    pir: "#EAB308",
  },
};
