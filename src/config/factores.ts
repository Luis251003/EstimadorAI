// El Word fija los porcentajes base. TODO: confirmar la distribución inicial por equipo.
export const DISTRIBUCION_SUGERIDA = { desarrollo: 50, calidad: 50 } as const;
// TODO: confirmar con el agente los porcentajes iniciales de factores específicos.
export const PORCENTAJES_ESPECIFICOS = {
  tecnologia: 5,
  complejidad: 2,
} as const;

export const PORCENTAJE_BASE_MAXIMO = 100;
