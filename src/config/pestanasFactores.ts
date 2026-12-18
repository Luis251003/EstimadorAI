import { getStepById } from "@/config/steps";

const ruta = getStepById("factores").path;
export const factoresTabDefinitions = [
  {
    id: "comunes-especificos",
    path: `${ruta}/comunes`,
    label: "Comunes y Específicos",
    titulo: "Factores comunes y específicos",
    subtitulo:
      "Los porcentajes se calculan sobre el esfuerzo base de Desarrollo y se distribuyen entre Desarrollo y Calidad.",
  },
  {
    id: "testing",
    path: `${ruta}/testing`,
    label: "Testing",
    titulo: "Factores de Testing",
    subtitulo:
      "Define las actividades de certificación, ciclos UAT y pruebas de regresión según porcentaje o esfuerzo fijo.",
  },
  {
    id: "estaticos",
    path: `${ruta}/estaticos`,
    label: "Estáticos",
    titulo: "Factores Estáticos",
    subtitulo: "Asigna horas directas por categoría para Desarrollo y Calidad",
  },
  {
    id: "soporte-ito",
    path: `${ruta}/soporte-ito`,
    label: "Soporte ITO",
    titulo: "Soporte ITO",
    subtitulo: "Asigna horas directas por categoría para Desarrollo y Calidad",
  },
  {
    id: "riesgos",
    path: `${ruta}/riesgos`,
    label: "Riesgos",
    titulo: "Factores de Riesgos",
    subtitulo:
      "Asigna horas de contingencia por riesgo y distribúyelas directamente entre Gestión, Desarrollo, Calidad e ITO.",
  },
] as const;

export type TabId = (typeof factoresTabDefinitions)[number]["id"];
export function pestanaFactores(id: TabId) {
  return factoresTabDefinitions.find((tab) => tab.id === id)!;
}
