import TarjetaKpi from "@/components/Kpi/TarjetaKpi";
import { FASES } from "@/config/fasesCostos";
import type { FaseId } from "@/models/FasesCostos/FasesCostos";
import { formatearHoras, formatearPorcentajeRol } from "@/utils/formatosEstimacion";

export default function FasesCostosKpis({
  totalHoras,
  faseMayor,
}: {
  totalHoras: number;
  faseMayor: { fase: FaseId; horas: number; porcentaje: number } | null;
}) {
  const fase = FASES.find(item => item.id === faseMayor?.fase);
  return (
    <div className="fases-costos-kpis" aria-label="Indicadores de fases y horas" role="group">
      <TarjetaKpi
        etiqueta="Esfuerzo Total Distribuido"
        valor={formatearHoras(totalHoras)}
        className="fases-costos-kpi"
      />
      <TarjetaKpi
        etiqueta="Fase de Mayor Inversión"
        valor={fase?.kpi ?? "—"}
        detalle={faseMayor ? `${formatearHoras(faseMayor.horas)} (${formatearPorcentajeRol(faseMayor.porcentaje, true)})` : undefined}
        className="fases-costos-kpi fases-costos-kpi--fase"
      />
    </div>
  );
}
