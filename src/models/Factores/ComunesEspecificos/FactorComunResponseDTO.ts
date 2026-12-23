import type { NivelFactor } from "../NivelFactor";

export interface FactorEvaluadoAgente {
  factorId: string;
  justificacion: string;
  nivel: NivelFactor;
}

export interface FactorComunResponseDTO {
  factores: FactorEvaluadoAgente[];
}
