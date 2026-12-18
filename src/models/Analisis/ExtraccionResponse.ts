import type { DatosAnalisisResponseDTO } from "@/models/Analisis/DatosAnalisisResponseDTO";

export interface ResumenExtraccion {
  completados: number;
  total: number;
  porcentaje: number;
  necesidadesDetectadas: number;
  necesidadesIncompletas: string[];
  respetados: number;
  obligatoriosPendientes: string[];
}
export interface ExtraccionResponse {
  analisis: DatosAnalisisResponseDTO;
  extraidos: string[];
  resumen: ResumenExtraccion;
}
