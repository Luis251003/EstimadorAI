import type { DatosAnalisisResponseDTO } from "@/models/Analisis/DatosAnalisisResponseDTO";

/** Snapshot local para validar que el análisis no cambió durante la generación. */
export interface GeneracionRequerimientosSnapshot {
  estimacionId: string;
  analisis: DatosAnalisisResponseDTO;
}
