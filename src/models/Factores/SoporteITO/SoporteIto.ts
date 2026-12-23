import type { ItoStageId } from "@/config/soporteIto";

export interface DatosPerfilIto {
  especialidad: string;
  horas: Record<ItoStageId, number>;
  comentario: string;
}

export interface ItoProfile extends DatosPerfilIto {
  id: string;
  esIA: boolean;
}

export type SoporteItoRequest =
  | { accion: "agregar"; datos: DatosPerfilIto }
  | { accion: "editar"; id: string; datos: DatosPerfilIto }
  | { accion: "eliminar"; id: string };
