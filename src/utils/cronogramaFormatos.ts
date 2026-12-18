import { redondear1Decimal, redondearHalfUp } from "@/utils/redondeo";

export function formatearDiasCronograma(dias: number, total = false): string {
  if (!Number.isFinite(dias)) return "—";
  const redondeado = redondear1Decimal(dias);
  if (total) return redondeado.toFixed(1) + " días";
  return Number.isInteger(redondeado)
    ? redondeado.toFixed(0) + " d"
    : redondeado.toFixed(1) + " d";
}

export function formatearSemanasCronograma(semanas: number): string {
  return Number.isFinite(semanas)
    ? redondear1Decimal(semanas).toFixed(1) + " sem"
    : "—";
}

export function formatearInicioFin(valor: number): string {
  return Number.isFinite(valor) ? redondear1Decimal(valor).toFixed(1) : "—";
}

export function formatearFtes(valor: number, unidad = true): string {
  return Number.isFinite(valor)
    ? redondearHalfUp(valor, 2).toFixed(2) + (unidad ? " FTEs" : "")
    : "—";
}
