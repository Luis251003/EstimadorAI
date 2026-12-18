export type GrupoFactor = "comunes" | "especificos";
export type OrigenFactor = "IA" | "Manual" | "Catalogo";
export interface DatosFactor {
  grupo: GrupoFactor;
  nombre: string;
  descripcion: string;
  porcentajeBase: number;
  porcentajeDesarrollo: number;
  porcentajeCalidad: number;
  comentario: string;
}
export interface Factor extends DatosFactor {
  id: string;
  origen: OrigenFactor;
}
