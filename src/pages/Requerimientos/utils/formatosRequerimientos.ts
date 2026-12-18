import { formatearDecimal } from "@/utils/formatosEstimacion";
export { formatearEntero as formatearTamano } from "@/utils/formatosEstimacion";

export function formatearEsfuerzo(
  valor: number | null,
  conUnidad = false,
): string {
  return formatearDecimal(valor, conUnidad ? " h" : "");
}
