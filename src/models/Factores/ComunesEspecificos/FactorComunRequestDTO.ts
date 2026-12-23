import type { FactorRequestDTO } from "../FactorRequestDTO";
import type { NivelFactor } from "../NivelFactor";

export type CriteriosPorNivel = Record<NivelFactor, string>;

export interface FactorCatalogoAgente {
  id: string;
  nombre: string;
  descripcion: string;
  criterios: CriteriosPorNivel
}

export interface FactorComunRequestDTO extends FactorRequestDTO{
  catalogo:FactorCatalogoAgente[];
}
  
