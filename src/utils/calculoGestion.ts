import { JORNADA_GESTION } from "@/config/gestion";
import type { EstadoEstimacion } from "@/models/Estimacion/EstadoEstimacion";
import { porcentajeEquipoValido } from "@/utils/calculoFactores";
import { calcularResumenEstimacion } from "@/utils/calculoResumen";

export function horasDeGestion(
  dias: number,
  jornada: number,
  porcentaje: number,
): number {
  return dias * jornada * (porcentaje / 100);
}

export function diasGestionValidos(valor: number): boolean {
  // TODO: las fuentes no indican un máximo de días.
  return Number.isFinite(valor * JORNADA_GESTION) && valor >= 0;
}

export function porcentajeGestionValido(valor: number): boolean {
  return porcentajeEquipoValido(valor);
}

export function calcularGestion(
  asignaciones: readonly { dias: number; porcentaje: number }[],
  previo = 0,
) {
  const filas = asignaciones.map(({ dias, porcentaje }) => {
    const diasValidos = diasGestionValidos(dias);
    const porcentajeValido = porcentajeGestionValido(porcentaje);
    return {
      dias: diasValidos ? dias : null,
      porcentaje: porcentajeValido ? porcentaje : null,
      diasPorJornada: diasValidos ? dias * JORNADA_GESTION : null,
      horas:
        diasValidos && porcentajeValido
          ? horasDeGestion(dias, JORNADA_GESTION, porcentaje)
          : null,
    };
  });
  const dias = filas.every((fila) => fila.dias !== null)
    ? filas.reduce((total, fila) => total + (fila.dias ?? 0), 0)
    : null;
  const horas = filas.every((fila) => fila.horas !== null)
    ? filas.reduce((total, fila) => total + (fila.horas ?? 0), 0)
    : null;
  return {
    filas,
    dias,
    horas,
    acumulado: horas === null ? null : previo + horas,
  };
}

export function obtenerPrevioGestion(
  estimacion: EstadoEstimacion,
): number | null {
  return calcularResumenEstimacion(estimacion).totales.total;
}
