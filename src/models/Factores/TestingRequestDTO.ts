import type {
  DatosAnalisisResponseDTO,
  NecesidadFuncional,
} from "@/models/Analisis/DatosAnalisisResponseDTO";
import type { Requerimiento } from "../Requerimientos/Requerimiento";

export interface TestingRequestDTO {
  baseDesarrollo: number;
  analisis: Omit<DatosAnalisisResponseDTO, "necesidades"> & {
    necesidades: (Omit<NecesidadFuncional, "criterios"> & {
      criteriosAceptacion: string[];
    })[];
  };
  requerimientos: Requerimiento[];
}
