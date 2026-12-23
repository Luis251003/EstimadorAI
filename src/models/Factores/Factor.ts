import type { NivelFactor } from "./NivelFactor";

export const TIPOS_FACTOR = ["comun", "especifico", "estatico", "riesgo","soporte","testing"] as const;
export type TipoFactor = (typeof TIPOS_FACTOR)[number];

export type OrigenFactor = "IA" | "Manual" | "Catalogo";

export interface FactorCatalogo {
  id: string;
  nombre: string;
  descripcion: string;
  tipo:TipoFactor;
  porcentajeDesarrollo: number;
  porcentajeCalidad: number;
  niveles: Record<NivelFactor, { porcentajeBase: number; criterio: string }>;
}

export interface DatosFactor {
  nombre: string;
  descripcion: string;
  tipo:TipoFactor;
  porcentajeBase: number;
  porcentajeDesarrollo: number;
  porcentajeCalidad: number;
  comentario: string;
  nivel: NivelFactor;
}
export interface Factor extends DatosFactor {
  id: string;
  origen: OrigenFactor;
}
