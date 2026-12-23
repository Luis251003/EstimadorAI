export interface HorasPorGrupoRiesgoDTO {
  gestion: number;
  desarrollo: number;
  calidad: number;
  ito: number;
}

export interface RiesgoDTO {
  nombre: string;
  horas: HorasPorGrupoRiesgoDTO;
  justificacion: string;
}

export interface RiesgoResponseDTO {
  riesgos: RiesgoDTO[];
}