export interface NecesidadFuncional {
  id: string;
  nombre: string;
  detalle: string;
  entregables: string[];
  aplicaciones: string[];
  criterios: string[];
}

export interface DatosAnalisisResponseDTO {
  nombre: string;
  descripcion: string;
  objetivo: string;
  problema: string;
  alcance: string;
  restricciones: string[];
  entregables: string[];
  exclusiones: string[];
  necesidades: NecesidadFuncional[];
  requisitosNoFuncionales: string[];
  lenguaje: string;
  frameworks: string[];
  basesDatos: string[];
  herramientas: string[];
  integraciones: string[];
  riesgos: string[];
  observaciones: string;
}
