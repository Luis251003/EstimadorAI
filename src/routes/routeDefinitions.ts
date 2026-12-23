import type { ComponentType } from "react";
import AnalisisPage from "@/pages/Analisis/AnalisisPage";
import RequerimientosPage from "@/pages/Requerimientos/RequerimientosPage";
import FactoresPage from "@/pages/Factores/Factores/FactoresPage";
import ResumenPage from "@/pages/Resumen/ResumenPage";
import RolesCostosPage from "@/pages/RolesCostos/RolesCostosPage";
import FasesCostosPage from "@/pages/FasesCostos/FasesCostosPage";
import CronogramaPage from "@/pages/Cronograma/CronogramaPage";
import DocumentoFinalPage from "@/pages/DocumentoFinal/DocumentoFinalPage";
import type { EtapaId } from "@/models/Estimacion/EtapaId";
import EstimacionFinalPage from "@/pages/EstimacionFinal/EstimacionFinalPage";
import DiasGestionPage from "@/pages/DiasGestion/DiasGestionPage";
import { DEFAULT_STEP_PATH, ENABLED_STEPS, type StepId } from "@/config/steps";

interface PageRoute {
  id: EtapaId;
  path: string;
  label: string;
  subtitle: string;
  group: string;
  Component: ComponentType;
}
// Única definición de orden, direcciones y textos para router, stepper y pie.
const COMPONENTS: Record<StepId, ComponentType> = {
  analisis: AnalisisPage,
  requerimientos: RequerimientosPage,
  factores: FactoresPage,
  resumen: ResumenPage,
  "roles-costos": RolesCostosPage,
  "dias-gestion": DiasGestionPage,
  "estimacion-final": EstimacionFinalPage,
  "fases-costos": FasesCostosPage,
  cronograma: CronogramaPage,
  "documento-final": DocumentoFinalPage,
};

export const routeDefinitions = ENABLED_STEPS.map((step) => ({
  ...step,
  Component: COMPONENTS[step.id],
})) as readonly PageRoute[];
export const defaultRoute = DEFAULT_STEP_PATH;

export function encontrarRutaEtapa(pathname: string) {
  return routeDefinitions.find(
    (route) => pathname === route.path || pathname.startsWith(route.path + "/"),
  );
}
