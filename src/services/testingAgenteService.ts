import { httpClient, HttpError } from "@/config/httpClient";
import type { TestingRequestDTO } from "@/models/Factores/TestingRequestDTO";
import type { TestingResponseDTO } from "@/models/Factores/TestingResponseDTO";
import { leerRespuestaTesting } from "@/utils/testingAgenteSchema";

import { datosParaF4 } from "@/utils/testingMapper";

const ENDPOINT = "http://127.0.0.1:8081/api/a2/testing";
const errores: Record<number, string> = {
  422: "El agente de Testing rechazó los datos. Revisa Análisis y Requerimientos.",
  502: "El modelo devolvió una respuesta inválida para Testing.",
  503: "El modelo de Testing no está disponible. Revisa Ollama y el modelo configurado.",
  504: "El agente de Testing tardó demasiado en responder.",
};

export async function solicitarTesting(
  entrada: TestingRequestDTO,
  signal: AbortSignal,
): Promise<TestingResponseDTO> {
  // El orquestador permite 300 s por defecto. Damos margen para recibir su 504.
  const timeout = AbortSignal.timeout(320_000);
  const inicio = performance.now();
  const duracion = () => Math.round(performance.now() - inicio);
  if (import.meta.env.DEV)
    console.info("[Testing F4] Inicio", {
      requerimientos: entrada.requerimientos.length,
    });
  let estado = "error";
  try {
    const datos = await httpClient.request(ENDPOINT, {
      method: "POST",
      body: datosParaF4(entrada),
      signal: AbortSignal.any([signal, timeout]),
    });
    const dto = leerRespuestaTesting(datos, entrada.baseDesarrollo);
    estado = "completado";
    return dto;
  } catch (error) {
    if (signal.aborted) estado = "cancelado";
    else if (timeout.aborted) estado = "tiempo agotado";
    else if (error instanceof HttpError) estado = "HTTP " + error.status;
    signal.throwIfAborted();
    if (timeout.aborted) throw new Error(errores[504]);
    if (error instanceof SyntaxError) throw new Error(errores[502]);
    if (error instanceof HttpError)
      throw new Error(
        errores[error.status] ??
          "No se pudo generar Testing (HTTP " +
            error.status +
            "). Revisa el orquestador.",
      );
    throw error;
  } finally {
    if (import.meta.env.DEV)
      console.info("[Testing F4] Fin", { estado, duracionMs: duracion() });
  }
}
