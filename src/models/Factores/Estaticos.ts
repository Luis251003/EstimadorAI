export interface StaticCategory {
  id: string;
  nombre: string;
  base: boolean;
}

export interface DatosFactorEstatico {
  nombre: string;
  comentario: string;
  horas: { Desarrollo: number; Calidad: number };
}

export interface StaticFactor extends DatosFactorEstatico {
  id: string;
  categoriaId: string;
  origen: "IA" | "Manual" | "Catalogo";
}

export interface Estaticos {
  categorias: StaticCategory[];
  factores: StaticFactor[];
}

export type EstaticosRequest =
  | { accion: "agregarCategoria"; id: string; nombre: string; factores?: DatosFactorEstatico[] }
  | { accion: "renombrarCategoria"; id: string; nombre: string }
  | { accion: "eliminarCategoria"; id: string }
  | { accion: "agregarFactor"; categoriaId: string; datos: DatosFactorEstatico }
  | { accion: "editar"; id: string; datos: DatosFactorEstatico }
  | { accion: "eliminar"; id: string };
