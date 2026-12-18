import { getStepById } from "@/config/steps";
import { VISTAS_FASES } from "@/config/fasesCostos";

const ruta = getStepById("estimacion-final").path;
export const PESTANAS_ESTIMACION_FINAL = [
  { id: "horas-costo", path: `${ruta}/horas-costo`, label: "Horas / Costo" },
  { id: "ftes", path: `${ruta}/ftes`, label: "FTEs" },
] as const;

export const VISTAS_ESTIMACION_FINAL = [
  { value: "horas", label: VISTAS_FASES.horas.etiqueta },
  { value: "costo", label: VISTAS_FASES.costo.etiqueta },
] as const;
