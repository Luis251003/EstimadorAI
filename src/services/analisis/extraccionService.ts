import type {
  ExtraccionRequest,
  OpcionesExtraccion,
  PasoExtraccion,
} from "@/models/Analisis/ExtraccionRequest";
import type { ExtraccionResponse } from "@/models/Analisis/ExtraccionResponse";
import { fusionarExtraccion } from "./fusionarExtraccion";
import { analisisService } from "./analisis";
import { validarDocumento } from "./documentos";

export type {
  OpcionesExtraccion,
  PasoExtraccion,
} from "@/models/Analisis/ExtraccionRequest";

function comprobarCancelacion(signal?: AbortSignal): void {
  if (signal?.aborted)
    throw new DOMException("La extracción fue cancelada.", "AbortError");
}

function progreso(paso: PasoExtraccion, opciones: OpcionesExtraccion): void {
  comprobarCancelacion(opciones.signal);
  opciones.onProgreso?.(paso);
  comprobarCancelacion(opciones.signal);
}

async function extraer(
  request: ExtraccionRequest,
  opciones: OpcionesExtraccion,
): Promise<ExtraccionResponse> {
  comprobarCancelacion(opciones.signal);
  progreso(0, opciones);
  validarDocumento(request.documento);
  progreso(1, opciones);
  progreso(2, opciones);
  const encontrados = await analisisService.extraerDocumento(
    request.documento,
    opciones.signal,
  );
  comprobarCancelacion(opciones.signal);
  progreso(3, opciones);
  return fusionarExtraccion(
    request.datosActuales,
    encontrados,
    request.actualizarExtraidos,
  );
}

export const extraccionService = {
  extraer(
    request: ExtraccionRequest,
    opciones: OpcionesExtraccion = {},
  ): Promise<ExtraccionResponse> {
    return extraer(request, opciones);
  },
};
