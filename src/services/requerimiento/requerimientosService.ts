import { HttpError, httpClient } from "@/config/httpClient";
import type { DatosAnalisisResponseDTO } from "@/models/Analisis/DatosAnalisisResponseDTO";
import type { RequerimientoResponseDTO } from "@/models/Requerimientos/RequerimientoResponseDTO";
import { camposObligatoriosPendientes } from "@/utils/analisisValidation";
import { isRecord } from "@/utils/isRecord";
import type { Requerimiento } from "@/models/Requerimientos/Requerimiento";
import { aRequerimiento } from "./requerimientosHelper";

export interface OpcionesGeneracion {
  signal?: AbortSignal;
  reintentarId?: string;
}

/** Ruta base del orquestador de IA (Agente 1). */
const ENDPOINT = "http://127.0.0.1:8081/api/a1";

function cancelacion(signal?: AbortSignal): void {
  if (signal?.aborted)
    throw new DOMException("La operación fue cancelada.", "AbortError");
}

function validarEntrada(
  analisis: DatosAnalisisResponseDTO,
  estimacionId: string,
): void {
  if (!estimacionId.trim() || camposObligatoriosPendientes(analisis).length)
    throw new Error(
      "Completa los campos obligatorios de Análisis antes de generar los requerimientos.",
    );
  if (!analisis.lenguaje.trim())
    throw new Error(
      "Declara el lenguaje de programación en Análisis antes de generar los requerimientos.",
    );
}

/** Las asociaciones son opcionales, pero las que existan deben pertenecer al análisis. */
export function validarVinculosNecesidad(
  analisis: DatosAnalisisResponseDTO,
  requerimientos: readonly Pick<RequerimientoResponseDTO, "necesidadId">[],
): void {
  const necesidades = new Set(analisis.necesidades.map((necesidad) => necesidad.id));
  if (
    requerimientos.some(
      (item) => item.necesidadId !== null && !necesidades.has(item.necesidadId),
    )
  )
    throw new Error(
      "La respuesta incluye una asociación a una necesidad que no pertenece al análisis.",
    );
}

export function idEstimacionPendiente(error: unknown): string | undefined {
  if (
    !(error instanceof HttpError) ||
    error.status !== 502 ||
    !isRecord(error.detail)
  )
    return undefined;
  const id = error.detail.id;
  return typeof id === "string" && id.trim() ? id : undefined;
}

export const requerimientosService = {
  async generar(
    analisis: DatosAnalisisResponseDTO,
    estimacionId: string,
    opciones: OpcionesGeneracion = {},
  ): Promise<Requerimiento[]> {
    validarEntrada(analisis, estimacionId);
    cancelacion(opciones.signal);

    console.log(analisis);

    const payload = opciones.reintentarId
      ? await httpClient.request(
          `${ENDPOINT}/estimaciones/${encodeURIComponent(opciones.reintentarId)}/reanudar`,
          { method: "POST", signal: opciones.signal },
        )
      : await httpClient.request(`${ENDPOINT}/estimaciones`, {
          method: "POST",
          body: analisis,
          signal: opciones.signal,
        });
    cancelacion(opciones.signal);

    console.log(payload);

    if (!Array.isArray(payload))
      throw new Error(
        "La respuesta del servicio no es una lista de requerimientos.",
      );

    const dtos = payload as RequerimientoResponseDTO[];
    validarVinculosNecesidad(analisis, dtos);
    return dtos.map((dto) => aRequerimiento(dto, estimacionId));
  },
};