import type { ETAPAS_GESTION, PERFILES_GESTION } from "@/config/gestion";

export type PerfilGestion = (typeof PERFILES_GESTION)[number];
export type EtapaGestion = (typeof ETAPAS_GESTION)[number]["nombre"];

export interface DedicacionGestion {
  dias: number;
  porcentaje: number;
  comentario: string;
}

export interface AsignacionGestion extends DedicacionGestion {
  etapa: EtapaGestion;
}

export interface RolGestion {
  perfil: PerfilGestion;
  alcance: string;
  origen: "IA" | "Manual";
  asignaciones: AsignacionGestion[];
}

export type GestionRequest =
  | { accion: "inicializar" }
  | { accion: "agregar"; perfil: PerfilGestion; alcance: string; porcentajes: Record<EtapaGestion, number>; comentario: string }
  | { accion: "editar"; perfil: PerfilGestion; etapa: EtapaGestion; datos: DedicacionGestion }
  | { accion: "eliminar"; perfil: PerfilGestion; etapa: EtapaGestion };

export interface GestionResponse {
  roles: RolGestion[];
}
