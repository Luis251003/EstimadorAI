import type { DisciplinaHoras } from "@/models/Estimacion/DisciplineHours";

export type HorasResumen = Record<DisciplinaHoras, number | null>;

export interface ResumenRow {
  id: string;
  concepto: string;
  horas: HorasResumen;
  total: number | null;
}

export interface ResumenTotals {
  horas: HorasResumen;
  total: number | null;
  porcentajes: HorasResumen;
}
