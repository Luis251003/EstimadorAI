import type { Complejidad } from "@/models/Requerimientos/Requerimiento";

export const PLATAFORMAS_REQUERIMIENTOS = [
  "Web",
  "API",
  "Consola",
  "Móvil",
  "Proceso interno",
  "Tableros y reportes",
  "Datos y almacenamiento",
  "Alertas y notificaciones",
] as const;

// TODO: sustituir esta matriz existente de A1 por la tabla de Estefany. El Word adjunto no contiene esa tabla.
export const TAMANOS_BASE: Record<Complejidad, Record<Complejidad, number>> = {
  simple: { simple: 1, promedio: 2, complejo: 3 },
  promedio: { simple: 2, promedio: 4, complejo: 6 },
  complejo: { simple: 4, promedio: 7, complejo: 10 },
};

// TODO: incorporar las tasas por lenguaje cuando se publiquen. Esta demo conserva la tasa genérica existente.
export const PRODUCTIVIDAD_PROVISIONAL = 0.115;
export const PRODUCTIVIDAD_POR_LENGUAJE: ReadonlyMap<string, number> = new Map<string, number>([
  ["java", 0.115],
  ["javascript", 0.115],
]);
