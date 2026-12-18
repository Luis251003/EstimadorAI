import { useEffect, useMemo } from "react";
import { useEstimacion } from "@/hooks/useEstimacion";
import {
  calcularResumenEstimacion,
  motivoBloqueoResumen,
} from "@/utils/calculoResumen";

export function useResumenEstimacion() {
  const { estimacion } = useEstimacion();
  const resumen = useMemo(
    () => calcularResumenEstimacion(estimacion),
    [estimacion],
  );

  useEffect(() => {
    if (import.meta.env.DEV)
      console.assert(
        resumen.consistente,
        "Resumen: las sumas por filas y disciplinas no coinciden.",
      );
  }, [resumen.consistente]);

  return {
    ...resumen,
    motivoBloqueo: motivoBloqueoResumen(estimacion, resumen),
  };
}
