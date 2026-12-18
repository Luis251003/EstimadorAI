import type { EstadoEstimacion } from "@/models/Estimacion/EstadoEstimacion";
import type { TestingRequestDTO } from "@/models/Factores/TestingRequestDTO";
import type { EvaluacionTesting } from "@/models/Factores/TestingResponseDTO";
import { sumarRequerimientos } from "@/utils/calculoRequerimientos";
import { actualizarTestingEnEstimacion } from "@/utils/estimacionState";
import { revisarVigenciaFases } from "@/utils/fasesDesdeEstimacion";
import { parsearActividadesTesting } from "@/utils/testingSchema";
import { testingService } from "@/services/testingService";

export function baseParaTesting(estimacion: EstadoEstimacion) {
  const { esfuerzo, cantidad } = sumarRequerimientos(estimacion.requerimientos);
  return cantidad > 0 ? esfuerzo : null;
}

export function crearEntradaTesting(
  estado: EstadoEstimacion,
): TestingRequestDTO {
  const baseDesarrollo = baseParaTesting(estado);
  if (
    baseDesarrollo === null ||
    !Number.isFinite(baseDesarrollo) ||
    baseDesarrollo < 0
  )
    throw new Error("Completa el esfuerzo de Desarrollo en Requerimientos.");
  const { analisis, requerimientos } = estado;
  return {
    baseDesarrollo,
    analisis: {
      ...analisis,
      necesidades: analisis.necesidades.map(({ criterios, ...necesidad }) => ({
        ...necesidad,
        criteriosAceptacion: criterios,
      })),
    },
    requerimientos,
  };
}

// Solo los campos leídos por F4. La huella y el envío deben usar el mismo contenido.
export function datosParaF4({
  baseDesarrollo,
  analisis: a,
  requerimientos,
}: TestingRequestDTO) {
  return {
    baseDesarrollo,
    analisis: {
      nombre: a.nombre,
      descripcion: a.descripcion,
      alcance: a.alcance,
      objetivo: a.objetivo,
      restricciones: a.restricciones,
      exclusiones: a.exclusiones,
      observaciones: a.observaciones,
      lenguaje: a.lenguaje,
      integraciones: a.integraciones,
      riesgos: a.riesgos,
      requisitosNoFuncionales: a.requisitosNoFuncionales,
      necesidades: a.necesidades.map(
        ({ nombre, detalle, criteriosAceptacion }) => ({
          nombre,
          detalle,
          criteriosAceptacion,
        }),
      ),
    },
    requerimientos: requerimientos.map((r) => ({
      codigo: r.codigo,
      nombre: r.nombre,
      descripcion: r.descripcion,
      complejidadCodigo: r.complejidadCodigo,
      complejidadRequerimiento: r.complejidadRequerimiento,
      usabilidad: r.usabilidad,
      plataforma: r.plataforma,
    })),
  };
}

export async function huellaTesting(
  entrada: TestingRequestDTO,
): Promise<string> {
  const bytes = new TextEncoder().encode(JSON.stringify(datosParaF4(entrada)));
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash), (n) =>
    n.toString(16).padStart(2, "0"),
  ).join("");
}

export async function prepararTestingConfirmado(
  estado: EstadoEstimacion,
): Promise<EstadoEstimacion> {
  if (estado.evaluacionTesting) {
    const huella = await huellaTesting(crearEntradaTesting(estado));
    return {
      ...estado,
      testingInicializado: estado.evaluacionTesting.huella === huella,
    };
  }
  // En borradores anteriores solo se sustituye la simulación intacta.
  if (!estado.actividadesTesting.length) return estado;
  return { ...estado, testingInicializado: !esSimulacionIntacta(estado) };
}

export function esSimulacionIntacta(estado: EstadoEstimacion): boolean {
  const simuladas = testingService.aplicar(
    { accion: "inicializar" },
    [],
    baseParaTesting(estado),
  ).actividades;
  return (
    JSON.stringify(estado.actividadesTesting) === JSON.stringify(simuladas)
  );
}

export function aplicarEvaluacionTesting(
  estado: EstadoEstimacion,
  evaluacionTesting: EvaluacionTesting,
): EstadoEstimacion {
  const nuevas = parsearActividadesTesting(
    evaluacionTesting.respuesta.actividades,
  );
  const anterior = estado.evaluacionTesting?.respuesta.actividades;
  // Reemplazar solo filas intactas. Las altas, bajas y ediciones del analista prevalecen.
  const actividades = anterior
    ? estado.actividadesTesting.map((actual) => {
        const previa = anterior.find((a) => a.id === actual.id);
        if (
          !previa ||
          actual.origen !== "IA" ||
          previa.nombre !== actual.nombre ||
          previa.metodo !== actual.metodo ||
          previa.parametro !== actual.parametro ||
          previa.comentario !== actual.comentario
        )
          return actual;
        return nuevas.find((a) => a.id === actual.id) ?? actual;
      })
    : nuevas;
  return revisarVigenciaFases(estado, {
    ...actualizarTestingEnEstimacion(estado, actividades),
    evaluacionTesting,
  });
}
