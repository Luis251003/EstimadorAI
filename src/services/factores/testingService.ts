import { USE_MOCK_SERVICES } from "@/config/services";
import {
  EQUIPO_TESTING,
  HORAS_SUGERIDAS_TESTING,
  PROPUESTA_TESTING,
} from "@/config/testing";
import type {
  ActividadTesting,
  TestingRequest,
  TestingResponse,
} from "@/models/Factores/Testing/Testing";
import { calcularTesting } from "@/utils/calculoTesting";
import { parsearActividadesTesting } from "@/utils/testingSchema";
import { formatearDecimal } from "@/utils/formatosEstimacion";

// TODO: confirmar el texto del bloqueo para la actividad de referencia.
export const AVISO_ELIMINAR_UAT1 =
  "No se puede eliminar: otras actividades dependen de UAT 1.";

function proponerActividades(base: number | null): ActividadTesting[] {
  const calculo = calcularTesting(PROPUESTA_TESTING, base);
  return PROPUESTA_TESTING.map((actividad, indice) => {
    const { metodo, parametro } = actividad;
    const base = calculo.filas[indice]?.base ?? null;
    const baseActividad =
      base === null ? "" : ` (${formatearDecimal(base, " h")})`;
    const porcentaje = formatearDecimal(parametro, "%");
    // TODO: confirmar la redacción de los comentarios que propone el agente de Testing.
    const comentario =
      metodo === "desarrollo"
        ? `Se aplica el ${porcentaje} al esfuerzo base de Desarrollo${baseActividad} para la certificación UAT.`
        : metodo === "uat1"
          ? `Segundo ciclo de certificación UAT para validar correcciones. Se calcula el ${porcentaje} sobre las horas de UAT 1${baseActividad}.`
          : `Se estiman ${formatearDecimal(parametro, " h")} fijas para las pruebas de regresión.`;
    return { ...actividad, origen: "IA", equipo: EQUIPO_TESTING, comentario };
  });
}

function aplicarTesting(
  request: TestingRequest,
  actividades: readonly ActividadTesting[],
  base: number | null,
): TestingResponse {
  if (request.accion === "inicializar")
    return { actividades: proponerActividades(base) };
  if (request.accion === "agregar") {
    const nueva: ActividadTesting = {
      ...request.datos,
      id: crypto.randomUUID(),
      origen: "Manual",
      referenciaUat1: false,
      equipo: EQUIPO_TESTING,
    };
    return { actividades: parsearActividadesTesting([...actividades, nueva]) };
  }
  const actual = actividades.find((actividad) => actividad.id === request.id);
  // TODO: confirmar el mensaje para una actividad eliminada previamente.
  if (!actual) throw new Error("La actividad ya no está disponible.");
  if (
    request.accion === "eliminar" &&
    actual.referenciaUat1 &&
    actividades.some((actividad) => actividad.metodo === "uat1")
  ) {
    throw new Error(AVISO_ELIMINAR_UAT1);
  }
  const siguientes =
    request.accion === "editar"
      ? actividades.map((actividad) =>
          actividad === actual ? { ...actividad, ...request.datos } : actividad,
        )
      : actividades.filter((actividad) => actividad !== actual);
  return { actividades: parsearActividadesTesting(siguientes) };
}

const local = {
  aplicar: aplicarTesting,
  sugerirHorasFijas: () => HORAS_SUGERIDAS_TESTING,
};

// TODO: conectar el servicio de Testing cuando exista el backend.
const servicios: { local: typeof local; backend?: typeof local } = { local };

export const testingService = USE_MOCK_SERVICES
  ? servicios.local
  : (servicios.backend ?? servicios.local);
