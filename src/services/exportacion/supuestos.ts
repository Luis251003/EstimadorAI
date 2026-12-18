import { USE_MOCK_SERVICES } from "@/config/services";
import { NOTA_MONEDA } from "@/config/documentoFinal";
import type { EstadoEstimacion } from "@/models/Estimacion/EstadoEstimacion";

function generarLocal({ analisis, diasGestion }: EstadoEstimacion) {
  return [
    `Jornada estándar de ${diasGestion.horasPorJornada ?? 0} horas hábiles.`,
    NOTA_MONEDA,
    ...analisis.riesgos
      .filter((r) => r.trim())
      .map((r) => `Riesgo: ${r.trim()}`),
    ...analisis.restricciones
      .filter((r) => r.trim())
      .map((r) => `Restricción: ${r.trim()}`),
  ];
}

const agentes: { mock: typeof generarLocal; backend?: typeof generarLocal } = {
  mock: generarLocal,
};
export const construirTextoSupuestos = USE_MOCK_SERVICES
  ? agentes.mock
  : (agentes.backend ?? agentes.mock);
