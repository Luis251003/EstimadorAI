import type { DisciplineHours } from "@/models/Estimacion/DisciplineHours";

export type { DisciplineHours } from "@/models/Estimacion/DisciplineHours";

export interface DatosRiesgo {
  nombre: string;
  comentarios: string;
  horas: DisciplineHours;
}

export interface RiskFactor extends DatosRiesgo {
  id: string;
  esIA: boolean;
}

export type RiesgosRequest =
  | { accion: "inicializar" }
  | { accion: "agregar"; datos: DatosRiesgo }
  | { accion: "editar"; id: string; datos: DatosRiesgo }
  | { accion: "eliminar"; id: string };

export interface RiesgosResponse {
  riesgos: RiskFactor[];
}
