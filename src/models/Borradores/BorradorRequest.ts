import type { EstadoEstimacion } from "@/models/Estimacion/EstadoEstimacion";

export interface GuardarBorradorRequest {
  estimacion: EstadoEstimacion;
}
export interface ListarBorradoresRequest {
  consulta?: string;
}
