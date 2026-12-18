import { FASES } from "@/config/fasesCostos";
import type { FaseId } from "@/models/FasesCostos/FasesCostos";

export const DIAS_POR_SEMANA = 5;
export const SEMANAS_POR_MES = 4;
export const HORIZONTES = [
  { value: "trimestre", label: "Trimestre (M1–M3)", meses: 3 },
  { value: "semestre", label: "Semestre (M1–M6)", meses: 6 },
] as const;

export const SUBTITULO_CRONOGRAMA =
  "Define la duración en días hábiles de cada fase, visualiza la línea de tiempo semanal y valida la capacidad de equipo (FTEs).";
export const SUBTITULO_PLAN = `1 semana = ${DIAS_POR_SEMANA} días hábiles. Edita los días de cada fase para recalcular automáticamente las semanas de inicio/fin y los FTEs requeridos.`;

const detalles = {
  planificacion: {
    corto: "planificación",
    color: "var(--phase-planificacion)",
  },
  analisis: { corto: "análisis y diseño", color: "var(--phase-analisis)" },
  desarrollo: {
    corto: "desarrollo y pruebas unitarias",
    color: "var(--phase-desarrollo)",
  },
  certificacion: { corto: "certificación", color: "var(--phase-pruebas)" },
  cab: { corto: "implementación", color: "var(--phase-implementacion)" },
  pir: { corto: "transferencia y cierre", color: "var(--phase-pir)" },
} satisfies Record<FaseId, { corto: string; color: string }>;

export const FASES_CRONOGRAMA = FASES.map(({ id, nombre }) => ({
  id,
  nombre,
  ...detalles[id],
}));
