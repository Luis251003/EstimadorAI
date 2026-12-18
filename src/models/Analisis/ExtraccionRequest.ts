import type { DatosAnalisisResponseDTO } from "@/models/Analisis/DatosAnalisisResponseDTO";

export interface ExtraccionRequest {
  documento: File;
  datosActuales: DatosAnalisisResponseDTO;
  actualizarExtraidos?: string[];
}
export type PasoExtraccion = 0 | 1 | 2 | 3;
export interface OpcionesExtraccion {
  signal?: AbortSignal;
  onProgreso?: (paso: PasoExtraccion) => void;
}
