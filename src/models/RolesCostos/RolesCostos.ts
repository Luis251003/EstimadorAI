import type { DisciplinaHoras } from "@/models/Estimacion/DisciplineHours";

export type Disciplina = DisciplinaHoras;

export interface DatosRolPerfil {
  nombre: string;
  disciplina: Disciplina;
  tarifaPen: number;
  porcentaje: number;
  comentario: string;
}

export interface RolPerfil extends DatosRolPerfil {
  id: string;
  esIA: boolean;
  nombreCorto?: string;
  recibeFactoresEstaticos?: boolean;
}

export interface RolRow {
  rol: RolPerfil;
  horasAsignadas: number | null;
  costoTotal: number | null;
}

export interface DisciplinaGroup {
  disciplina: Disciplina;
  horasDisciplina: number | null;
  sumaPorcentaje: number;
  esValida: boolean;
  roles: RolRow[];
}

export interface RolesTotals {
  horasAsignadas: number | null;
  costoTotal: number | null;
  tarifaPonderada: number | null;
  porcentajeDistribuido: number | null;
  rolesActivos: number;
}

export type RolesCostosRequest =
  | { accion: "inicializar" }
  | { accion: "agregar"; datos: DatosRolPerfil }
  | { accion: "editar"; id: string; datos: DatosRolPerfil }
  | { accion: "eliminar"; id: string };

export interface RolesCostosResponse {
  roles: RolPerfil[];
}
