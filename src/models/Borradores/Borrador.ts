import type { EstadoEstimacion } from "@/models/Estimacion/EstadoEstimacion";

export interface Borrador {
  id: string;
  nombre: string;
  actualizadoEn: string;
  estimacion: EstadoEstimacion;
}
