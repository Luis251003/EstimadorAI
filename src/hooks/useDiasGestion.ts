import { useEstimacion } from "@/hooks/useEstimacion";
import type {
  CantidadPersonas,
  EstadoDiasGestion,
} from "@/models/DiasGestion/DiasGestion";
import type { FaseId } from "@/models/FasesCostos/FasesCostos";
import {
  crearCapacidadesPorDefecto,
  normalizarCantidadPersonas,
  tieneErroresDiasGestion,
  validarEstadoDiasGestion,
} from "@/utils/calculoDiasGestion";

export function useDiasGestion() {
  const {
    estimacion,
    revisionSesion,
    actualizarDiasGestion,
    resultadoDiasGestion,
    completarDiasGestion,
    guardando,
  } = useEstimacion();
  const datos = estimacion.diasGestion;
  const errores = validarEstadoDiasGestion(datos);
  const cambiar = (cambios: Partial<EstadoDiasGestion>) =>
    actualizarDiasGestion({ ...datos, ...cambios });
  const bloqueo =
    estimacion.estadosEtapas["fases-costos"] !== "completada"
      ? "Confirma Fases y horas antes de continuar."
      : tieneErroresDiasGestion(errores)
        ? "Revisa los campos de Días y Gestión."
        : null;
  return {
    datos,
    errores,
    bloqueo,
    guardando,
    completarDiasGestion,
    revisionSesion,
    resultado: resultadoDiasGestion,
    cambiarPlanificacion: (valor: number | null) =>
      cambiar({ juicioExpertosPlanificacion: valor }),
    cambiarJornada: (valor: number | null) =>
      cambiar({ horasPorJornada: valor }),
    restablecer: () => cambiar({ capacidades: crearCapacidadesPorDefecto() }),
    cambiarCapacidad: (n: CantidadPersonas, valor: number | null) =>
      cambiar({ capacidades: { ...datos.capacidades, [n]: valor } }),
    cambiarPersonas: (id: string, valor: number) =>
      cambiar({
        personasPorRol: {
          ...datos.personasPorRol,
          [id]: normalizarCantidadPersonas(valor),
        },
      }),
    cambiarAsignacion: (id: FaseId, valor: number | null) =>
      cambiar({
        asignacionesPorFase: { ...datos.asignacionesPorFase, [id]: valor },
      }),
  };
}

export type VistaDiasGestion = ReturnType<typeof useDiasGestion>;
