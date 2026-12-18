import { useMemo, useState } from "react";
import { useEstimacion } from "@/hooks/useEstimacion";
import { FASES } from "@/config/fasesCostos";
import type {
  CeldasPorFase,
  FaseId,
  MatrizDistribucion,
} from "@/models/FasesCostos/FasesCostos";
import type { RolPerfil } from "@/models/RolesCostos/RolesCostos";
import {
  crearMatrizDistribucion,
  faseMayorInversionHoras,
} from "@/utils/calculoFasesHoras";

export function useFasesCostos() {
  const {
    estimacion,
    horasPorRolYFase: filas,
    guardando,
    completarFasesCostos,
    guardarMatrizDistribucion,
  } = useEstimacion();
  const [idRol, setIdRol] = useState<string | null>(null);
  const matriz = useMemo(
    () =>
      crearMatrizDistribucion(
        estimacion.rolesCostos,
        estimacion.matrizDistribucionFases,
      ),
    [estimacion.rolesCostos, estimacion.matrizDistribucionFases],
  );
  const filasConHoras = filas.filter(
    (fila) => fila.horasRol !== null && fila.horasRol > 0,
  );
  const totalHoras = filasConHoras.reduce(
    (total, fila) => total + (fila.horasRol ?? 0),
    0,
  );
  const filasFase = filasConHoras.map((fila) => fila.horas);
  const totalPorFase = Object.fromEntries(
    FASES.map((fase) => [
      fase.id,
      filasFase.reduce((total, fila) => total + (fila[fase.id] ?? 0), 0),
    ]),
  ) as Record<FaseId, number>;
  const faseMayor = faseMayorInversionHoras(filasFase);
  const motivoBloqueo = filas.some((fila) => !fila.valida)
    ? "Cada rol de Desarrollo o Calidad con horas debe sumar 100%."
    : null;

  function cambiarPorcentaje(rol: RolPerfil, fase: FaseId, valor: number) {
    if (!Number.isFinite(valor) || valor < 0 || valor > 100) return;
    const anterior = (matriz[rol.id] ??
      Object.fromEntries(FASES.map((fase) => [fase.id, 0]))) as CeldasPorFase;
    const siguiente: MatrizDistribucion = {
      ...matriz,
      [rol.id]: { ...anterior, [fase]: valor },
    };
    guardarMatrizDistribucion(siguiente);
  }

  return {
    filas,
    totalHoras,
    totalPorFase,
    faseMayor,
    motivoBloqueo,
    idRol,
    onDetalle: setIdRol,
    filaDetalle: filas.find((fila) => fila.rol.id === idRol),
    cambiarPorcentaje,
    guardando,
    completarFasesCostos,
  };
}
