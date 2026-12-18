import type { DatosAnalisisResponseDTO } from "@/models/Analisis/DatosAnalisisResponseDTO";
import type { Requerimiento } from "../Requerimientos/Requerimiento";
export interface InicializarFactoresRequest {
  analisis: DatosAnalisisResponseDTO;
  requerimientos: Requerimiento[];
}
