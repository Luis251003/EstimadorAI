import {
  CATALOGO_FACTORES_COMUNES,
  DISTRIBUCION_SUGERIDA,
  PORCENTAJES_ESPECIFICOS,
} from "@/config/factores";
import { USE_MOCK_SERVICES } from "@/config/services";
import type { Factor } from "@/models/Factores/Factor";
import type { InicializarFactoresRequest } from "@/models/Factores/FactoresRequest";
import type { InicializarFactoresResponse } from "@/models/Factores/FactoresResponse";
import { parsearInicializarFactoresResponse } from "@/utils/factoresSchema";

function cancelacion(signal?: AbortSignal): void {
  if (signal?.aborted)
    throw new DOMException("La operación fue cancelada.", "AbortError");
}
function esperar(signal?: AbortSignal): Promise<void> {
  cancelacion(signal);
  return new Promise((resolve, reject) => {
    const cancelar = () => {
      clearTimeout(timeout);
      signal?.removeEventListener("abort", cancelar);
      reject(new DOMException("La operación fue cancelada.", "AbortError"));
    };
    const timeout = setTimeout(() => {
      signal?.removeEventListener("abort", cancelar);
      resolve();
    }, 800);
    signal?.addEventListener("abort", cancelar, { once: true });
  });
}
export function proponerFactores(
  request: InicializarFactoresRequest,
  origenEspecificos: "IA" | "Catalogo" = "IA",
): InicializarFactoresResponse {
  const factores: Factor[] = CATALOGO_FACTORES_COMUNES.map((datos, index) => ({
    ...datos,
    id: "catalogo-factor-" + (index + 1),
    origen: "Catalogo",
  }));
  const datos = request.analisis;
  const tecnologias = [
    datos.lenguaje,
    ...datos.frameworks,
    ...datos.basesDatos,
    ...datos.herramientas,
  ]
    .map((item) => item.trim())
    .filter(Boolean);
  if (tecnologias.length)
    factores.push({
      id: "ia-experiencia-tecnologica",
      origen: origenEspecificos,
      grupo: "especificos",
      nombre: "Experiencia tecnológica / Nueva tecnología",
      descripcion: [...new Set(tecnologias)].join(", "),
      porcentajeBase: PORCENTAJES_ESPECIFICOS.tecnologia,
      porcentajeDesarrollo: DISTRIBUCION_SUGERIDA.desarrollo,
      porcentajeCalidad: DISTRIBUCION_SUGERIDA.calidad,
      // TODO: validar los textos sugeridos por el agente de factores específicos.
      comentario: `Se propone ${PORCENTAJES_ESPECIFICOS.tecnologia}% por las tecnologías declaradas: ${[...new Set(tecnologias)].join(", ")}.`,
    });
  const complejos = request.requerimientos.filter(
    (item) =>
      item.complejidadCodigo === "complejo" ||
      item.complejidadRequerimiento === "complejo",
  );
  if (complejos.length)
    factores.push({
      id: "ia-requisito-complejo",
      origen: origenEspecificos,
      grupo: "especificos",
      nombre: "Requisito complejo",
      descripcion: complejos.map((item) => item.nombre).join(", "),
      porcentajeBase: PORCENTAJES_ESPECIFICOS.complejidad,
      porcentajeDesarrollo: DISTRIBUCION_SUGERIDA.desarrollo,
      porcentajeCalidad: DISTRIBUCION_SUGERIDA.calidad,
      comentario: `Se propone ${PORCENTAJES_ESPECIFICOS.complejidad}% para ${complejos.length} requerimientos con complejidad alta.`,
    });
  return parsearInicializarFactoresResponse({ factores });
}
export const factoresService = {
  // TODO: adoptar el contrato real de Comunes y Específicos cuando esté disponible.
  async inicializar(
    request: InicializarFactoresRequest,
    signal?: AbortSignal,
  ): Promise<InicializarFactoresResponse> {
    const snapshot = structuredClone(request);
    await esperar(signal);
    cancelacion(signal);
    return proponerFactores(snapshot, USE_MOCK_SERVICES ? "IA" : "Catalogo");
  },
};
