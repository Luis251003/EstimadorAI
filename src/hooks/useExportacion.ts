import { useState } from "react";
import { useToast } from "@/hooks/useToast";
import type {
  DocumentoFinal,
  FormatoDocumentoId,
} from "@/models/DocumentoFinal/DocumentoFinal";
import { generarArchivo } from "@/services/exportacionService";
import { FORMATOS_EXPORTACION, MENSAJES } from "@/config/documentoFinal";
import { nombreArchivoPropuesta } from "@/utils/documentoFinal";

export function useExportacion(modelo: DocumentoFinal) {
  const { mostrarToast } = useToast();
  const [generando, setGenerando] = useState<FormatoDocumentoId | null>(null);
  const [fallido, setFallido] = useState<FormatoDocumentoId | null>(null);

  async function descargar(formato: FormatoDocumentoId) {
    if (generando) return;
    setGenerando(formato);
    setFallido(null);
    try {
      const archivo = await generarArchivo(formato, modelo);
      const enlace = document.createElement("a");
      const extension = FORMATOS_EXPORTACION.find(
        (f) => f.id === formato,
      )!.extension;
      enlace.download = nombreArchivoPropuesta(
        modelo.cabecera.titulo,
        extension,
        modelo.fechaISO,
      );
      enlace.href = URL.createObjectURL(archivo);
      try {
        document.body.append(enlace);
        enlace.click();
        mostrarToast(MENSAJES[formato === "excel" ? "listoExcel" : formato]);
      } finally {
        enlace.remove();
        window.setTimeout(() => URL.revokeObjectURL(enlace.href), 30000);
      }
    } catch {
      setFallido(formato);
    } finally {
      setGenerando(null);
    }
  }
  return { generando, descargar, fallido };
}
