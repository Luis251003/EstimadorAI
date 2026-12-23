import type { Complejidad, Usabilidad } from "../Requerimientos/Requerimiento";

export interface ProyectoAgenteDTO {
  objetivo: string;
  alcance: string;
  exclusiones: string[];
  restricciones: string[];
  riesgos: string[];
  requisitosNoFuncionales: string[];
  lenguaje: string;
  frameworks: string[];
  basesDatos: string[];
  herramientas: string[];
  integraciones: string[];
}

export interface RequerimientoAgenteDTO {
  codigo: string;
  nombre: string;
  descripcion: string;
  complejidadCodigo: Complejidad;
  complejidadRequerimiento: Complejidad;
  usabilidad: Usabilidad;
  lenguaje: string;
  plataforma: string;
}

export interface FactorRequestDTO{
  proyecto: ProyectoAgenteDTO;
  requerimientos: RequerimientoAgenteDTO[];
}