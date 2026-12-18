import { useMemo, useState } from "react";
import { useEstimacion } from "@/hooks/useEstimacion";
import { useEstimacionFinal } from "@/hooks/useEstimacionFinal";
import type { HorizonteCronograma } from "@/models/Cronograma/Cronograma";
import type { FaseId } from "@/models/FasesCostos/FasesCostos";
import {
  calcularFilasCronograma,
  calcularTotalesCronograma,
} from "@/utils/cronograma";

export function useCronograma() {
  const {
    estimacion,
    guardarCronograma,
    completarCronograma,
    guardando,
    resultadoDiasGestion,
  } = useEstimacion();
  const { resultado } = useEstimacionFinal();
  const [horizonte, setHorizonte] = useState<HorizonteCronograma>("trimestre");
  const [drawer, setDrawer] = useState<{
    tipo: "detalle" | "configurar";
    faseId: FaseId;
  } | null>(null);
  const filas = useMemo(
    () => calcularFilasCronograma(estimacion.cronograma, resultado),
    [estimacion.cronograma, resultado],
  );
  const totals = calcularTotalesCronograma(filas, resultado);
  const indice = filas.findIndex((f) => f.id === drawer?.faseId);
  const fila = filas[indice];
  const seleccion =
    drawer && fila ? { drawer, fila, anterior: filas[indice - 1] } : null;
  return {
    estimacion,
    horizonte,
    setHorizonte,
    filas,
    totals,
    resultado,
    seleccion,
    equipo: resultadoDiasGestion.equipo,
    abrirDetalle: (faseId: FaseId) => setDrawer({ tipo: "detalle", faseId }),
    abrirConfigurar: (faseId: FaseId) =>
      setDrawer({ tipo: "configurar", faseId }),
    cerrarDrawer: () => setDrawer(null),
    guardarCronograma,
    completarCronograma,
    guardando,
  };
}
