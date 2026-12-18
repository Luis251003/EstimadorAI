import type { FaseId } from "@/models/FasesCostos/FasesCostos";
import type { RolPerfil } from "@/models/RolesCostos/RolesCostos";

export type CantidadPersonas = 1 | 2 | 3 | 4 | 5;

export type CapacidadPorPersonas = Record<CantidadPersonas, number | null>;

export type PestanaDiasGestion = "dias" | "gestion";

export interface EstadoDiasGestion {
  personasPorRol: Record<string, CantidadPersonas>;
  capacidades: CapacidadPorPersonas;
  horasPorJornada: number | null;
  juicioExpertosPlanificacion: number | null;
  asignacionesPorFase: Record<FaseId, number | null>;
}

export interface CeldaDiaRol {
  faseId: FaseId;
  dias: number | null;
  esMayorEsfuerzo: boolean;
}

export interface FilaDiasRol {
  rol: RolPerfil;
  celdas: Record<FaseId, CeldaDiaRol>;
  horasTotales: number;
}

export interface ResumenFaseDias {
  faseId: FaseId;
  nombre: string;
  dias: number;
  esJuicioExpertos: boolean;
}

export interface FilaEquipoProyecto {
  rol: RolPerfil;
  personas: CantidadPersonas;
  capacidadEfectiva: number;
}

export interface FilaGestionFase {
  faseId: FaseId;
  nombre: string;
  dias: number;
  porcentajeAsignacion: number | null;
  horasGestion: number;
}

export interface FaseMasLarga {
  faseId: FaseId;
  nombre: string;
  dias: number;
}

export interface ResultadoDiasGestion {
  filasRoles: FilaDiasRol[];
  resumenFases: ResumenFaseDias[];
  totalDias: number;
  esfuerzoTecnicoHoras: number;
  faseMasLarga: FaseMasLarga | null;
  equipo: FilaEquipoProyecto[];
  filasGestion: FilaGestionFase[];
  totalHorasGestion: number;
}

export interface ErroresDiasGestion {
  capacidades: Partial<Record<CantidadPersonas, string>>;
  horasPorJornada?: string;
  juicioExpertosPlanificacion?: string;
  asignacionesPorFase: Partial<Record<FaseId, string>>;
}
