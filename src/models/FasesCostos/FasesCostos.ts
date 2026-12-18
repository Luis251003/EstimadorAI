import type { RolPerfil } from "@/models/RolesCostos/RolesCostos";

export type FaseId = "planificacion" | "analisis" | "desarrollo" | "certificacion" | "cab" | "pir";
export type CeldasPorFase = Record<FaseId, number | null>;
export type VistaFases = "horas" | "costo";
export type MatrizDistribucion = Record<string, CeldasPorFase>;

export interface FaseEstatica {
  cab: number | null;
  pir: number | null;
}

export interface PoliticaFases {
  estaticasPorRol: Record<"desarrollo" | "calidad", string | null>;
  saldoCalidadCertificacion: boolean;
}

export interface FuentesFases {
  gestion: ReadonlyMap<string, CeldasPorFase>;
  ito: ReadonlyMap<string, CeldasPorFase>;
  estaticas: Record<"desarrollo" | "calidad", FaseEstatica>;
  horasResumen: number | null;
  rolesValidos: boolean;
  politica: PoliticaFases;
}

export interface RolFasesRow {
  rol: RolPerfil;
  horasAsignadas: number | null;
  horas: CeldasPorFase;
  costos: CeldasPorFase;
  totalHoras: number | null;
  totalCosto: number | null;
  modo: "gestion" | "ito" | "curva" | "calidad" | "pendiente" | "sin-horas";
  motivo: string | null;
}

export interface FasesTotals {
  horas: CeldasPorFase;
  costos: CeldasPorFase;
  totalHoras: number;
  totalCosto: number | null;
}

export interface FaseMayorInversion {
  id: FaseId;
  horas: number;
  costo: number;
  porcentaje: number;
}
