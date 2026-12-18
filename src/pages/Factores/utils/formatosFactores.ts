import { formatearDecimal } from "@/utils/formatosEstimacion";

export function formatearDecimalFactor(valor: number): string {
  return formatearDecimal(valor);
}

export { formatearHoras as formatearHorasFactor } from "@/utils/formatosEstimacion";

export function formatearPorcentajeFactor(valor: number): string {
  return formatearDecimal(valor, "%");
}
