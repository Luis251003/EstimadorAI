export const NIVELES_FACTOR = ["ninguno", "bajo", "medio", "alto"] as const;
export type NivelFactor = (typeof NIVELES_FACTOR)[number];