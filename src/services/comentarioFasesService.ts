import { getStepNumber } from "@/config/steps";
import { FASES } from "@/config/fasesCostos";
import { USE_MOCK_SERVICES } from "@/config/services";
import type { RolFasesRow } from "@/models/FasesCostos/FasesCostos";
import {
  formatearHoras,
  formatearPorcentajeRol,
} from "@/utils/formatosEstimacion";

function componerMock(fila: RolFasesRow): string {
  if (fila.motivo) return fila.motivo;
  if (fila.modo === "sin-horas")
    return "El perfil no tiene horas asignadas en Roles y Tarifa.";
  if (fila.modo === "gestion" || fila.modo === "ito") {
    return (
      `Distribución heredada de Factores (Etapa ${getStepNumber("factores")}). El perfil conserva allí sus ` +
      formatearHoras(fila.totalHoras) +
      " repartidas por fase."
    );
  }
  const cab = fila.horas.cab ?? 0;
  const pir = fila.horas.pir ?? 0;
  const saldo = fila.totalHoras === null ? null : fila.totalHoras - cab - pir;
  const introduccion =
    "Distribución calculada automáticamente: " +
    formatearHoras(cab) +
    " en CAB/Implementación y " +
    formatearHoras(pir) +
    ` en PIR/Cierre provienen de Factores Estáticos (Etapa ${getStepNumber("factores")}).`;
  if (fila.modo === "calidad") {
    return (
      introduccion +
      " Las " +
      formatearHoras(saldo) +
      " restantes se asignan a Certificación."
    );
  }
  const curva = FASES.flatMap((fase) =>
    fase.curva === undefined
      ? []
      : [formatearPorcentajeRol(fase.curva) + " en " + fase.nombre],
  );
  return (
    introduccion +
    " Las " +
    formatearHoras(saldo) +
    " restantes se asignan según la curva estándar de construcción: " +
    new Intl.ListFormat("es", { type: "conjunction" }).format(curva) +
    "."
  );
}

const servicios: { mock: typeof componerMock; backend?: typeof componerMock } =
  { mock: componerMock };
export const comentarioFasesService = {
  obtener: USE_MOCK_SERVICES
    ? servicios.mock
    : (servicios.backend ?? servicios.mock),
};
