import type { EQUIPO_TESTING, METODOS_TESTING } from "@/config/testing";

export type MetodoTesting = keyof typeof METODOS_TESTING;

export interface DatosActividadTesting {
  nombre: string;
  metodo: MetodoTesting;
  parametro: number;
  comentario: string;
}

export interface ActividadTesting extends DatosActividadTesting {
  id: string;
  origen: "IA" | "Manual";
  referenciaUat1: boolean;
  equipo: typeof EQUIPO_TESTING;
}

export type TestingRequest =
  | { accion: "inicializar" }
  | { accion: "agregar"; datos: DatosActividadTesting }
  | { accion: "editar"; id: string; datos: DatosActividadTesting }
  | { accion: "eliminar"; id: string };

export interface TestingResponse {
  actividades: ActividadTesting[];
}
