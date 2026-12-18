import TarjetaKpi from "@/components/Kpi/TarjetaKpi";
import type { CronogramaTotals } from "@/models/Cronograma/Cronograma";
import {
  formatearDiasCronograma,
  formatearFtes,
  formatearInicioFin,
} from "@/utils/cronogramaFormatos";
import {
  formatearHoras,
  formatearPorcentajeRol,
} from "@/utils/formatosEstimacion";

export default function CronogramaKpis({
  totals,
}: {
  totals: CronogramaTotals;
}) {
  const asignado = totals.esfuerzoAsignadoPorcentaje;
  return (
    <div
      className="cronograma-kpis"
      aria-label="Indicadores del cronograma"
      role="group"
    >
      <TarjetaKpi
        etiqueta="Duración Total"
        valor={formatearDiasCronograma(totals.duracionDias, true)}
        detalle="Días hábiles efectivos"
        className="cronograma-kpi"
      />
      <TarjetaKpi
        etiqueta="Horizonte en Semanas"
        valor={formatearInicioFin(totals.horizonteSemanas) + " semanas"}
        detalle={`${formatearInicioFin(totals.meses)} meses`}
        className="cronograma-kpi cronograma-kpi--primary"
      />
      <TarjetaKpi
        etiqueta="Esfuerzo Planificado"
        valor={formatearHoras(totals.esfuerzoHoras)}
        detalle={`${formatearPorcentajeRol(asignado, asignado !== 100)} asignado`}
        className="cronograma-kpi"
      />
      <TarjetaKpi
        etiqueta="Pico Máximo de Equipo"
        valor={totals.pico ? formatearFtes(totals.pico.ftes) : "0.00 FTEs"}
        detalle={totals.pico ? `En ${totals.pico.nombre}` : "Sin fase pico"}
        className="cronograma-kpi"
      />
    </div>
  );
}
