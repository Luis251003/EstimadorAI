import type { Borrador } from "@/models/Borradores/Borrador";

export interface GuardarBorradorResponse {
  borrador: Borrador;
}
export interface IncidenciaBorrador {
  nombre: string;
  actualizadoEn: string | undefined;
  motivo: string;
}

export interface ListarBorradoresResponse {
  incidencias?: IncidenciaBorrador[];
  borradores: Borrador[];
}
