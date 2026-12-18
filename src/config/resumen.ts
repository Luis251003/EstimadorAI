import type { DisciplinaHoras } from "@/models/Estimacion/DisciplineHours";

export const FILAS_RESUMEN = [
  {
    id: "base",
    concepto: "Estimación Base (Requerimientos)",
    origen: "requerimientos",
  },
  {
    id: "comunes",
    concepto: "F1 - Factores Comunes",
    origen: "comunes-especificos",
  },
  {
    id: "especificos",
    concepto: "F2 - Específico del proyecto",
    origen: "comunes-especificos",
  },
  { id: "testing", concepto: "F4 - Testing", origen: "testing" },
  { id: "estaticos", concepto: "F5 - Factores Estáticos", origen: "estaticos" },
  { id: "soporteIto", concepto: "F5 - Soporte ITO", origen: "soporte-ito" },
  { id: "riesgos", concepto: "F6 - Factor de Riesgos", origen: "riesgos" },
] as const;

export const DISCIPLINAS_RESUMEN = {
  gestion: { kpi: "Gestión", nombre: "Gestión", columna: "Gestión (h)" },
  desarrollo: {
    kpi: "Desarrollo",
    nombre: "Desarrollo",
    columna: "Desarrollo (h)",
  },
  calidad: {
    kpi: "Calidad / Testing",
    nombre: "Calidad",
    columna: "Calidad (h)",
  },
  ito: { kpi: "Soporte ITO", nombre: "ITO", columna: "ITO (h)" },
} as const satisfies Record<
  DisciplinaHoras,
  { kpi: string; nombre: string; columna: string }
>;

export const ORDEN_COLUMNAS = [
  "gestion",
  "desarrollo",
  "calidad",
  "ito",
] as const satisfies readonly DisciplinaHoras[];
export const ORDEN_DISTRIBUCION = [
  "desarrollo",
  "calidad",
  "gestion",
  "ito",
] as const satisfies readonly DisciplinaHoras[];
