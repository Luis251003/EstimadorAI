import TarjetaKpi from "@/components/Kpi/TarjetaKpi";
import { VISTAS_FASES } from "@/config/fasesCostos";
import type { ResultadoFinal } from "@/models/EstimacionFinal/EstimacionFinal";
import {
  formatPEN,
  formatearEntero,
  formatearHoras,
  formatearPorcentajeRol,
} from "@/utils/formatosEstimacion";
import HorasCostoTable from "./HorasCostoTable";
import ViewToggle, { type ViewToggleProps } from "./ViewToggle";

export default function HorasCostoTab({
  resultado,
  vista,
  onChange,
}: ViewToggleProps & { resultado: ResultadoFinal }) {
  const { total, porcentajeAsignado, duracion, fases } = resultado;
  const porcentaje = formatearPorcentajeRol(
    porcentajeAsignado,
    porcentajeAsignado !== 100,
  );
  return (
    <>
      <div
        className="fases-costos-kpis ef-kpis"
        role="group"
        aria-label="Indicadores de estimación final"
      >
        <TarjetaKpi
          className="fases-costos-kpi"
          etiqueta="Esfuerzo Total Distribuido"
          valor={formatearHoras(total.decimas / 10)}
          detalle={`${porcentaje} asignado en ${fases.length} fases`}
        />
        <TarjetaKpi
          className="fases-costos-kpi"
          etiqueta="Duración total"
          valor={`${formatearEntero(duracion)} días laborales`}
        />
        <TarjetaKpi
          className="fases-costos-kpi fases-costos-kpi--presupuesto"
          etiqueta="Presupuesto Total (PEN)"
          valor={formatPEN(total.centavos / 100)}
        />
      </div>
      <section className="fases-costos-card">
        <header className="fases-costos-card__encabezado">
          <div>
            <h2 id="ef-distribucion">
              Distribución de Horas y Presupuesto por Fase
            </h2>
            <p>{VISTAS_FASES.horas.subtitulo}</p>
          </div>
          <ViewToggle vista={vista} onChange={onChange} />
        </header>
        <HorasCostoTable resultado={resultado} vista={vista} />
      </section>
    </>
  );
}
