import type { DisciplineHours } from "@/models/Factores/Riesgos/Riesgos";

export const DISCIPLINAS_RIESGO = [
  { id: "gestion", nombre: "Gestión", columna: "Gestión (h)" },
  { id: "desarrollo", nombre: "Desarrollo", columna: "Desarrollo (h)" },
  { id: "calidad", nombre: "Calidad", columna: "Calidad (h)" },
  { id: "ito", nombre: "Soporte ITO", columna: "ITO (h)" },
] as const satisfies readonly {
  id: keyof DisciplineHours;
  nombre: string;
  columna: string;
}[];
