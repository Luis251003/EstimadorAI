import { redondear1Decimal, redondearHalfUp } from "@/utils/redondeo";

const decimal = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const entero = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const centavos = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatearDecimal(valor: number | null, unidad = ""): string {
  return valor === null || !Number.isFinite(valor)
    ? "—"
    : decimal.format(redondear1Decimal(valor)) + unidad;
}

export function formatearHoras(valor: number | null): string {
  return formatearDecimal(valor, " h");
}

export function formatearEntero(valor: number | null): string {
  return valor === null || !Number.isFinite(valor) ? "—" : entero.format(valor);
}

export function formatPEN(valor: number | null): string {
  return valor === null || !Number.isFinite(valor)
    ? "—"
    : "S/ " + centavos.format(redondearHalfUp(valor, 2));
}

export function formatearPorcentajeRol(
  valor: number | null,
  decimales = false,
): string {
  if (valor === null || !Number.isFinite(valor)) return "—";
  const redondeado = redondear1Decimal(valor);
  return decimales || !Number.isInteger(redondeado)
    ? formatearDecimal(redondeado, "%")
    : formatearEntero(redondeado) + "%";
}
