import { redondear1Decimal } from "@/utils/redondeo";

export function horasDirectasValidas(valor: number): boolean {
  return (
    Number.isFinite(valor * 10) &&
    valor >= 0 &&
    redondear1Decimal(valor) === valor
  );
}

export function leerHorasDirectas(
  valor: string,
  requerido = false,
): number | null {
  const texto = valor.trim();
  if (!texto) return requerido ? null : 0;
  if (!/^(?:\d+(?:[.,]\d?)?|[.,]\d)$/.test(texto)) return null;
  const horas = Number(texto.replace(",", "."));
  return horasDirectasValidas(horas) ? horas : null;
}

// Los borradores antiguos admitían más precisión. Editar otro campo no debe redondear sus horas.
export function leerHorasEditadas(
  texto: string,
  original?: number,
  requerido = false,
): number | null {
  return original !== undefined && texto === original.toFixed(1)
    ? original
    : leerHorasDirectas(texto, requerido);
}
