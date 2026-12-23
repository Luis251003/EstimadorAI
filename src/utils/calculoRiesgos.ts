import { DISCIPLINAS_RIESGO } from "@/config/riesgos";
import type { DisciplineHours, RiskFactor } from "@/models/Factores/Riesgos/Riesgos";
import { formatearDecimal } from "@/utils/formatosEstimacion";
import { redondear1Decimal } from "@/utils/redondeo";

export const crearHorasRiesgo = (): DisciplineHours => ({
  gestion: 0,
  desarrollo: 0,
  calidad: 0,
  ito: 0,
});

export {
  horasDirectasValidas as horasRiesgoValidas,
  leerHorasDirectas as leerHorasRiesgo,
} from "@/utils/horasDirectas";

export function totalPorRiesgo(horas: DisciplineHours): number {
  return redondear1Decimal(
    horas.gestion + horas.desarrollo + horas.calidad + horas.ito,
  );
}

export function tieneHorasRiesgo(horas: DisciplineHours): boolean {
  return totalPorRiesgo(horas) > 0;
}

export function totalPorDisciplina(
  riesgos: readonly RiskFactor[],
): DisciplineHours {
  const totales = crearHorasRiesgo();
  for (const { horas } of riesgos) {
    for (const { id } of DISCIPLINAS_RIESGO) totales[id] += horas[id];
  }
  for (const { id } of DISCIPLINAS_RIESGO)
    totales[id] = redondear1Decimal(totales[id]);
  return totales;
}

export function calcularTotalesRiesgos(
  riesgos: readonly RiskFactor[],
  previo: number | null = null,
) {
  const disciplinas = totalPorDisciplina(riesgos);
  const total = totalPorRiesgo(disciplinas);
  return {
    disciplinas,
    total,
    acumulado: previo === null ? null : previo + total,
  };
}

export function describirHorasRiesgo(horas: DisciplineHours): string {
  const partes = DISCIPLINAS_RIESGO.filter(({ id }) => horas[id] > 0).map(
    ({ id, nombre }) => formatearDecimal(horas[id], " h") + " en " + nombre,
  );
  return partes.length
    ? new Intl.ListFormat("es", { type: "conjunction" }).format(partes)
    : formatearDecimal(0, " h");
}
