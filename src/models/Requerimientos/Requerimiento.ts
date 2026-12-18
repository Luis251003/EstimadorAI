export const COMPLEJIDADES = ["simple", "promedio", "complejo"] as const;
export const USABILIDADES = [1, 2, 3] as const;
export const ORIGENES_REQUERIMIENTO = ["IA", "Manual"] as const;

export type Complejidad = (typeof COMPLEJIDADES)[number];
export type Usabilidad = (typeof USABILIDADES)[number];
export type OrigenRequerimiento = (typeof ORIGENES_REQUERIMIENTO)[number];

/** Entidad final: todo requerimiento guardado está completo y con sus medidas calculadas. */
export interface Requerimiento {
  id: string;
  codigo: string;
  nombre: string;
  descripcion: string;
  complejidadCodigo: Complejidad;
  complejidadRequerimiento: Complejidad;
  usabilidad: Usabilidad;
  /** Puede ser null si el requerimiento no está asociado a una necesidad. */
  necesidadId: string | null;
  lenguaje: string;
  plataforma: string;
  comentario: string | null;
  origen: OrigenRequerimiento;
  productividad: number;
  tamanio: number;
  tamanioTotal: number;
  esfuerzo: number;
}

/** Lo que se edita en el formulario: puede estar incompleto mientras se escribe. */
export interface BorradorRequerimiento {
  nombre: string;
  descripcion: string;
  complejidadCodigo: Complejidad | null;
  complejidadRequerimiento: Complejidad | null;
  usabilidad: Usabilidad | null;
  lenguaje: string;
  plataforma: string;
  comentario: string;
}