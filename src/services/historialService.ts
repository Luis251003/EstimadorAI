import type {
  DocumentoFinal,
  EntradaHistorial,
} from "@/models/DocumentoFinal/DocumentoFinal";
import type { EstadoEstimacion } from "@/models/Estimacion/EstadoEstimacion";
import { USE_MOCK_SERVICES } from "@/config/services";
import { isRecord } from "@/utils/isRecord";
import { parsearEstadoEstimacion } from "@/utils/borradoresSchema";
import { tieneCambiosSinGuardar } from "@/utils/estimacionState";

const CLAVE = "estimador.historial.v1";
type ResumenCierre = Pick<
  EntradaHistorial,
  "id" | "nombre" | "fecha" | "horas" | "presupuesto" | "semanas"
>;

function leer(valor: string | null): unknown[] {
  const datos: unknown = valor === null ? [] : JSON.parse(valor);
  if (!Array.isArray(datos))
    throw new Error("Formato de historial incompatible.");
  return datos;
}

function listar(): ResumenCierre[] {
  try {
    return leer(localStorage.getItem(CLAVE)).flatMap((item) => {
      if (
        !isRecord(item) ||
        typeof item.id !== "string" ||
        typeof item.nombre !== "string" ||
        typeof item.fecha !== "string"
      )
        return [];
      const kpis =
        isRecord(item.modelo) && isRecord(item.modelo.kpis)
          ? item.modelo.kpis
          : {};
      const horas = item.horas ?? kpis.esfuerzoTotal;
      const presupuesto = item.presupuesto ?? kpis.presupuestoTotal;
      const semanas = item.semanas ?? kpis.horizonteSemanas;
      return typeof horas === "number" &&
        typeof presupuesto === "number" &&
        typeof semanas === "number"
        ? [
            {
              id: item.id,
              nombre: item.nombre,
              fecha: item.fecha,
              horas,
              presupuesto,
              semanas,
            },
          ]
        : [];
    });
  } catch {
    return [];
  }
}

function guardarEstimacion(
  estimacion: EstadoEstimacion,
  modelo: DocumentoFinal,
  guardarBorrador: () => void,
) {
  if (modelo.bloqueos.length)
    throw new Error("Revisa las etapas pendientes antes de finalizar.");
  const entrada: EntradaHistorial = {
    id: estimacion.id,
    fecha: new Date().toISOString(),
    nombre: modelo.cabecera.titulo,
    horas: modelo.totalHorasPerfiles,
    presupuesto: modelo.totalCostoPerfiles ?? 0,
    semanas: modelo.kpis.horizonteSemanas,
    modelo,
    estimacion,
    seleccion: estimacion.documentoSeleccion,
    observaciones: estimacion.documentoObservaciones,
  };
  try {
    const original = localStorage.getItem(CLAVE);
    const registros = leer(original);
    const mismo = (item: unknown) => isRecord(item) && item.id === entrada.id;
    const previo = registros.find(mismo);
    if (isRecord(previo) && isRecord(previo.estimacion)) {
      const anterior = parsearEstadoEstimacion(previo.estimacion);
      if (
        !tieneCambiosSinGuardar(parsearEstadoEstimacion(estimacion), anterior)
      ) {
        return listar();
      }
    }
    localStorage.setItem(
      CLAVE,
      JSON.stringify([entrada, ...registros.filter((r) => !mismo(r))]),
    );
    try {
      guardarBorrador();
    } catch (error) {
      if (original === null) localStorage.removeItem(CLAVE);
      else localStorage.setItem(CLAVE, original);
      throw error;
    }
    return listar();
  } catch (cause) {
    throw new Error("No se pudo guardar la estimación en Historial.", {
      cause,
    });
  }
}
const local = { listar, guardarEstimacion };
const servicios: { mock: typeof local; backend?: typeof local } = {
  mock: local,
};
export const historialService = USE_MOCK_SERVICES
  ? servicios.mock
  : (servicios.backend ?? servicios.mock);
