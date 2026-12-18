import type { Requerimiento } from "@/models/Requerimientos/Requerimiento";

export interface GenerarRequerimientosResponse {
  requerimientos: Requerimiento[];
  avisos?: string[];
}

export interface CatalogosRequerimientos {
  programas: string[];
  plataformas: string[];
}
