import { httpClient } from "@/config/httpClient";
import { CATALOGO_FACTORES_COMUNES } from "@/config/Factores/factorComun";
import type { DatosAnalisisResponseDTO } from "@/models/Analisis/DatosAnalisisResponseDTO";
import type { FactorComunRequestDTO } from "@/models/Factores/ComunesEspecificos/FactorComunRequestDTO";
import type {
  FactorComunResponseDTO,
  FactorEvaluadoAgente,
} from "@/models/Factores/ComunesEspecificos/FactorComunResponseDTO";
import type { Factor } from "@/models/Factores/Factor";
import type { Requerimiento } from "@/models/Requerimientos/Requerimiento";
import { NIVELES_FACTOR, type NivelFactor } from "@/models/Factores/NivelFactor";
import { isRecord } from "@/utils/isRecord";

// RUTA DEL ENDPOINT
const ENDPOINT = "http://127.0.0.1:8081/api/a2/factores-comunes";

// METODO PARA CANCELAR SOLITICUD
function cancelar(signal?: AbortSignal): void {
  if (signal?.aborted)
    throw new DOMException("La operación fue cancelada.", "AbortError");
}

// VALIDACION DEL NIVEL DE FACTOR
function esNivelFactor(valor: unknown): valor is NivelFactor {
  return (
    typeof valor === "string" &&
    NIVELES_FACTOR.some((nivel) => nivel === valor)
  );
}

// VALIDACION Y FORMATEO DE RESPUESTA 
function parsearRespuesta(payload: unknown): FactorComunResponseDTO {
  if (!isRecord(payload) || !Array.isArray(payload.factores))
    throw new Error(
      "La respuesta del servicio de factores comunes no tiene el formato esperado.",
    );

  const factores: FactorEvaluadoAgente[] = payload.factores.map(
    (factor, indice) => {
      if (
        !isRecord(factor) ||
        typeof factor.factorId !== "string" ||
        !factor.factorId.trim() ||
        typeof factor.justificacion !== "string" ||
        !esNivelFactor(factor.nivel)
      )
        throw new Error(
          `El factor común en la posición ${indice + 1} tiene datos inválidos.`,
        );

      return {
        factorId: factor.factorId,
        justificacion: factor.justificacion,
        nivel: factor.nivel,
      };
    },
  );

  return { factores };
}

function construirRequest(
  analisis: DatosAnalisisResponseDTO,
  requerimientos: readonly Requerimiento[],
): FactorComunRequestDTO {
  return {
    proyecto: {
      objetivo: analisis.objetivo,
      alcance: analisis.alcance,
      exclusiones: [...analisis.exclusiones],
      restricciones: [...analisis.restricciones],
      riesgos: [...analisis.riesgos],
      requisitosNoFuncionales: [...analisis.requisitosNoFuncionales],
      lenguaje: analisis.lenguaje,
      frameworks: [...analisis.frameworks],
      basesDatos: [...analisis.basesDatos],
      herramientas: [...analisis.herramientas],
      integraciones: [...analisis.integraciones],
    },
    requerimientos: requerimientos.map(
      ({
        codigo,
        nombre,
        descripcion,
        complejidadCodigo,
        complejidadRequerimiento,
        usabilidad,
        lenguaje,
        plataforma,
      }) => ({
        codigo,
        nombre,
        descripcion,
        complejidadCodigo,
        complejidadRequerimiento,
        usabilidad,
        lenguaje,
        plataforma,
      }),
    ),
    catalogo: CATALOGO_FACTORES_COMUNES.map((factor) => ({
      id: factor.id,
      nombre: factor.nombre,
      descripcion: factor.descripcion,
      criterios: {
        ninguno: factor.niveles.ninguno.criterio,
        bajo: factor.niveles.bajo.criterio,
        medio: factor.niveles.medio.criterio,
        alto: factor.niveles.alto.criterio,
      },
    })),
  };
}

function aFactores(
  respuesta: FactorComunResponseDTO,
): (Factor & { grupo: "comunes" })[] {
  return respuesta.factores.map((evaluado) => {
    const catalogo = CATALOGO_FACTORES_COMUNES.find(
      (factor) => factor.id === evaluado.factorId,
    );
    if (!catalogo)
      throw new Error(
        `El servicio devolvió un factor común desconocido: ${evaluado.factorId}.`,
      );
    const nivel = catalogo.niveles[evaluado.nivel];
    return {
      id: evaluado.factorId,
      origen: "IA",
      grupo: "comunes",
      nombre: catalogo.nombre,
      descripcion: catalogo.descripcion,
      tipo: catalogo.tipo,
      nivel: evaluado.nivel,
      porcentajeBase: nivel.porcentajeBase,
      porcentajeDesarrollo: catalogo.porcentajeDesarrollo * 100,
      porcentajeCalidad: catalogo.porcentajeCalidad * 100,
      comentario: evaluado.justificacion,
    };
  });
}

// Servicio para generar factores comunes.
export const comunService = {
  construirRequest,
  aFactores,
  async generar(
    request: FactorComunRequestDTO,
    opciones: { signal?: AbortSignal } = {},
  ): Promise<FactorComunResponseDTO> {
    cancelar(opciones.signal);
    const payload = await httpClient.request(ENDPOINT, {
      method: "POST",
      body: request,
      signal: opciones.signal,
    });
    console.log(payload)
    cancelar(opciones.signal);
    return parsearRespuesta(payload);
  },
};