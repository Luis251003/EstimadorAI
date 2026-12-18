import TarjetaKpi from "@/components/Kpi/TarjetaKpi";
import { DISCIPLINAS_RESUMEN, ORDEN_COLUMNAS } from "@/config/resumen";
import type { ResumenTotals } from "@/models/Resumen/ResumenEstimacion";
import { formatearDecimal, formatearHoras } from "@/utils/formatosEstimacion";

export default function ResumenKpis({ totales }: { totales: ResumenTotals }) {
  return (
    <div className="resumen-kpis" aria-live="polite" aria-atomic="true">
      <TarjetaKpi
        etiqueta="Esfuerzo Total Consolidado"
        valor={formatearHoras(totales.total)}
        className="resumen-kpi resumen-kpi--total"
      />
      {ORDEN_COLUMNAS.map((id) => (
        <TarjetaKpi
          key={id}
          etiqueta={DISCIPLINAS_RESUMEN[id].kpi}
          valor={formatearHoras(totales.horas[id])}
          className="resumen-kpi"
          detalle={
            totales.porcentajes[id] === null
              ? undefined
              : formatearDecimal(totales.porcentajes[id], "% del total")
          }
        />
      ))}
    </div>
  );
}
