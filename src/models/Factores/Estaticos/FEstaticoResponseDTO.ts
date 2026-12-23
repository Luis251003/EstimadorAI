export type Categoria =
  | "implementacion"
  | "pruebas_unitarias"
  | "post_implementacion"
  | "preparacion_ambiente"
  | "misc";

export const CATEGORIA_LABEL: Record<Categoria, string> = {
  implementacion: "Implementación",
  pruebas_unitarias: "Pruebas unitarias",
  post_implementacion: "Post implementación",
  preparacion_ambiente: "Preparación de ambiente",
  misc: "Misceláneos",
};

export interface HorasEstaticoDTO {
  desarrollo: number;
  calidad: number;
}

export interface EstaticoDTO {
  categoria: Categoria;
  nombre: string;
  horas: HorasEstaticoDTO;
  justificacion: string;
}

export interface EstaticoResponseDTO {
  estaticos: EstaticoDTO[];
}