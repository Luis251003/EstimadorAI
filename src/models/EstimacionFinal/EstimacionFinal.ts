import type { FaseId } from "@/models/FasesCostos/FasesCostos";
import type { RolPerfil } from "@/models/RolesCostos/RolesCostos";

export interface FaseFinal {
  id: FaseId;
  columna: string;
  dias: number;
}

export interface CeldaHoras { decimas: number }
export interface CeldaCosto { centavos: number }
export type ImporteFinal = CeldaHoras & CeldaCosto;

export interface CeldaFinal extends ImporteFinal {
  fte: number;
  maximo: boolean;
}

export interface RolFinal {
  rol: RolPerfil;
  total: ImporteFinal;
  celdas: Record<FaseId, CeldaFinal>;
}

export interface ResultadoFinal {
  fases: FaseFinal[];
  filas: RolFinal[];
  porFase: Record<FaseId, ImporteFinal>;
  total: ImporteFinal;
  jornada: number;
  duracion: number;
  porcentajeAsignado: number;
}
