import { useEffect, useMemo } from "react";
import { useEstimacion } from "@/hooks/useEstimacion";
import type { ExportSelection } from "@/models/DocumentoFinal/DocumentoFinal";
import { construirDocumentoFinal } from "@/utils/documentoFinal";

export function useDocumentoFinal() {
  const contexto = useEstimacion();
  const { estimacion, actualizarDocumento } = contexto;
  const {
    documentoObservaciones: observaciones,
    documentoSeleccion: seleccion,
  } = estimacion;
  const modelo = useMemo(
    () => construirDocumentoFinal(estimacion),
    [estimacion],
  );
  useEffect(() => {
    if (import.meta.env.DEV && Math.abs(modelo.diferenciaHoras) > 1e-7)
      console.warn(
        "Diferencia de horas entre roles y fases",
        modelo.diferenciaHoras,
      );
  }, [modelo.diferenciaHoras]);
  return {
    ...contexto,
    modelo,
    observaciones,
    seleccion,
    cambiarSeccion: (id: keyof ExportSelection, marcada: boolean) =>
      actualizarDocumento(observaciones, { ...seleccion, [id]: marcada }),
    setObservaciones: (texto: string) => actualizarDocumento(texto, seleccion),
  };
}
