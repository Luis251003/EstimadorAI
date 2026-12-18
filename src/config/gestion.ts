import { FASES } from "@/config/fasesCostos";
import { getStepById } from "@/config/steps";

export const JORNADA_GESTION = 8;

export const PERFILES_GESTION = [
  "Jefe de Proyecto",
  "Jefe de Programa",
  "Scrum Master / Agile Coach",
  "Líder de PMO",
] as const;

// Mantiene los nombres del contrato de Gestión e ITO en los borradores anteriores.
export const ETAPAS_GESTION = FASES.map(({ nombre, diasIniciales }) => ({
  nombre,
  dias: diasIniciales,
}));
export const ASIGNACION_PROPUESTA_GESTION = FASES.map(
  (fase) => fase.asignacionInicial,
);

export const MIN_PERSONAS_ROL = 1;
export const MAX_PERSONAS_ROL = 5;
export const CANTIDAD_PERSONAS_OPCIONES = [1, 2, 3, 4, 5] as const;

export const CAPACIDAD_POR_DEFECTO = {
  1: 1.0,
  2: 1.7,
  3: 2.3,
  4: 2.8,
  5: 3.2,
} as const;

export const DIAS_PLANIFICACION_DEFAULT = FASES.find(
  (fase) => fase.id === "planificacion",
)!.diasIniciales;
export const MAX_HORAS_JORNADA = 24;

export const SUBTITULOS_DIAS_GESTION = {
  dias: "Calcula los días laborales de cada fase según las horas y estima el esfuerzo del jefe de proyecto",
  gestion:
    "Calcula los días laborales de cada fase según las horas y la capacidad del equipo",
} as const;

const ruta = getStepById("dias-gestion").path;
export const PESTANAS_DIAS_GESTION = [
  { id: "dias", path: `${ruta}/dias`, label: "Días por Fase" },
  { id: "gestion", path: `${ruta}/gestion`, label: "Gestión" },
] as const;
