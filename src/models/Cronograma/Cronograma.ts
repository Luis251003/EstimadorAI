import type { FaseId } from "@/models/FasesCostos/FasesCostos";
import type { RolPerfil } from "@/models/RolesCostos/RolesCostos";

export type HorizonteCronograma = "trimestre" | "semestre";

export interface PhaseConfig {
  id: FaseId;
  inicioManual?: number;
  solapamiento: boolean;
}

export interface PhaseSchedule {
  id: FaseId;
  nombre: string;
  color: string;
  dias: number;
  semanas: number;
  inicio: number;
  fin: number;
  ftes: number;
  horas: number;
  costo: number;
  perfiles: FtesPorRol[];
  primera?: number;
  ultima?: number;
  esPico: boolean;
}

export interface FtesPorRol {
  rol: RolPerfil;
  horas: number;
  ftes: number;
}

export interface CronogramaTotals {
  duracionDias: number;
  horizonteSemanas: number;
  meses: number;
  esfuerzoHoras: number;
  esfuerzoAsignadoPorcentaje: number;
  ftePromedio: number;
  pico: PhaseSchedule | null;
  inicio: number;
  fin: number;
}
