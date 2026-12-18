import { useMemo } from "react";
import { useEstimacion } from "@/hooks/useEstimacion";
import { calcularEstimacionFinal } from "@/utils/calculoEstimacionFinal";

export function useEstimacionFinal() {
  const {
    estimacion,
    resultadoDiasGestion,
    horasPorRolYFase,
    completarEstimacionFinal,
    guardando,
    revisionSesion,
  } = useEstimacion();
  const jornada = estimacion.diasGestion.horasPorJornada;
  const resultado = useMemo(
    () =>
      calcularEstimacionFinal(horasPorRolYFase, resultadoDiasGestion, jornada),
    [horasPorRolYFase, resultadoDiasGestion, jornada],
  );
  return { resultado, completarEstimacionFinal, guardando, revisionSesion };
}
