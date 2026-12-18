import { FASES } from "@/config/fasesCostos";
import type { FaseId } from "@/models/FasesCostos/FasesCostos";

export type PorFase<T> = Record<FaseId, T>;

export function porFase<T>(calcular: (id: FaseId) => T): PorFase<T> {
  return Object.fromEntries(
    FASES.map(({ id }) => [id, calcular(id)]),
  ) as PorFase<T>;
}
