interface StepConfig {
  id: string;
  path: string;
  label: string;
  subtitle: string;
  group: "Definición" | "Estimación" | "Planificación y entrega";
  enabled: boolean;
}

export const STEPS = [
  {
    id: "analisis",
    path: "/analisis",
    label: "Análisis",
    subtitle: "Carga y revisa los datos",
    group: "Definición",
    enabled: true,
  },
  {
    id: "requerimientos",
    path: "/requerimientos",
    label: "Requerimientos",
    subtitle: "Requerimientos funcionales",
    group: "Definición",
    enabled: true,
  },
  {
    id: "factores",
    path: "/factores",
    label: "Factores",
    subtitle: "Factores de ajuste",
    group: "Estimación",
    enabled: true,
  },
  {
    id: "resumen",
    path: "/resumen",
    label: "Resumen",
    subtitle: "Horas totales",
    group: "Estimación",
    enabled: true,
  },
  {
    id: "roles-costos",
    path: "/roles-costos",
    label: "Roles y Tarifa",
    subtitle: "Costo por equipo de trabajo",
    group: "Planificación y entrega",
    enabled: true,
  },
  {
    id: "fases-costos",
    path: "/fases-costos",
    label: "Fases y horas",
    subtitle: "Horas por fase",
    group: "Planificación y entrega",
    enabled: true,
  },
  {
    id: "dias-gestion",
    path: "/dias-gestion",
    label: "Días y Gestión",
    subtitle: "Duración laboral",
    group: "Planificación y entrega",
    enabled: true,
  },
  {
    id: "estimacion-final",
    path: "/estimacion-final",
    label: "Estimación Final",
    subtitle: "Horas, costo y FTEs",
    group: "Planificación y entrega",
    enabled: true,
  },
  {
    id: "cronograma",
    path: "/cronograma",
    label: "Cronograma",
    subtitle: "Plan de trabajo",
    group: "Planificación y entrega",
    enabled: true,
  },
  {
    id: "documento-final",
    path: "/documento-final",
    label: "Documento final",
    subtitle: "Exportar estimación",
    group: "Planificación y entrega",
    enabled: true,
  },
] as const satisfies readonly StepConfig[];

export type StepId = (typeof STEPS)[number]["id"];
export interface StepDefinition extends StepConfig {
  id: StepId;
}

export const ENABLED_STEPS: readonly StepDefinition[] = STEPS.filter(
  (step) => step.enabled,
);
export const STEP_IDS = ENABLED_STEPS.map((step) => step.id);
export const TOTAL_STEPS = ENABLED_STEPS.length;
export const DEFAULT_STEP_PATH = ENABLED_STEPS[0]?.path ?? "/analisis";

export function getStepById(id: StepId): StepDefinition {
  return (
    ENABLED_STEPS.find((step) => step.id === id) ??
    STEPS.find((step) => step.id === id)!
  );
}

export function getStepNumber(id: StepId): number {
  return ENABLED_STEPS.findIndex((step) => step.id === id) + 1;
}

export function getPreviousStep(id: StepId): StepDefinition | undefined {
  const index = ENABLED_STEPS.findIndex((step) => step.id === id);
  return index > 0 ? ENABLED_STEPS[index - 1] : undefined;
}

export function getNextStep(id: StepId): StepDefinition | undefined {
  const index = ENABLED_STEPS.findIndex((step) => step.id === id);
  return index >= 0 ? ENABLED_STEPS[index + 1] : undefined;
}

export function getPhaseBadge(id: StepId): string {
  const step = getStepById(id);
  const etiqueta =
    id === "documento-final" ? "Estimación completa" : step.group;
  return `Fase ${getStepNumber(id)} de ${TOTAL_STEPS} · ${etiqueta}`;
}
