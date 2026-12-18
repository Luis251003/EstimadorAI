import type {
  DocumentoFinal,
  Exportador,
  FormatoDocumentoId,
} from "@/models/DocumentoFinal/DocumentoFinal";
import {
  EXPORTACION_EXCEL_HABILITADA,
  MENSAJES,
} from "@/config/documentoFinal";

export class ExcelPendiente extends Error {
  readonly codigo = "NO_IMPLEMENTADO";
  constructor() {
    super(MENSAJES.excel);
  }
}

const excel: Exportador = {
  async generar() {
    throw new ExcelPendiente();
  },
};
const exportadores: Record<FormatoDocumentoId, Exportador> = {
  pdf: {
    async generar(modelo) {
      return (await import("./exportacion/pdf")).generar(modelo);
    },
  },
  word: {
    async generar(modelo) {
      return (await import("./exportacion/word")).generar(modelo);
    },
  },
  excel,
};

export async function generarArchivo(
  formato: FormatoDocumentoId,
  modelo: DocumentoFinal,
) {
  if (formato === "excel" && !EXPORTACION_EXCEL_HABILITADA)
    throw new ExcelPendiente();
  if (modelo.bloqueos.length) throw new Error(MENSAJES.bloqueo);
  if (!modelo.secciones.some((s) => s.id !== "observaciones"))
    throw new Error(MENSAJES.vacio);
  return exportadores[formato].generar(modelo);
}
