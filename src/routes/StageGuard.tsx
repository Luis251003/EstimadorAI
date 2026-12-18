import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useEstimacion } from "@/hooks/useEstimacion";
import type { EtapaId } from "@/models/Estimacion/EtapaId";
import { puedeAccederEtapa } from "@/utils/estimacionState";
import { defaultRoute } from "@/routes/routeDefinitions";

export default function StageGuard({
  etapa,
  children,
}: {
  etapa: EtapaId;
  children: ReactNode;
}) {
  const { estimacion } = useEstimacion();
  return puedeAccederEtapa(estimacion, etapa) ? (
    children
  ) : (
    <Navigate to={defaultRoute} replace />
  );
}
