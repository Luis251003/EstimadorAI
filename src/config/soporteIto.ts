import { FASES } from "@/config/fasesCostos";

export const ETAPAS_ITO = FASES;
export type ItoStageId = (typeof ETAPAS_ITO)[number]["id"];

export const ESPECIALIDADES_ITO = [
  "Administrador AS400",
  "Administrador Control-M",
  "Administrador de BD SQL",
  "Administrador de FS",
] as const;
