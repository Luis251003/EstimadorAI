import { DISCIPLINAS_RIESGO } from "@/config/riesgos";
import type { RiskFactor } from "@/models/Factores/Riesgos/Riesgos";
import CalculoResumenFactor from "@/pages/Factores/Factores/components/CalculoResumenFactor";
import { totalPorRiesgo } from "@/utils/calculoRiesgos";
import { formatearDecimal } from "@/utils/formatosEstimacion";

export default function DetalleRiesgo({ riesgo }: { riesgo: RiskFactor }) {
  const distribucion = DISCIPLINAS_RIESGO.map(
    ({ id, nombre }) =>
      [nombre, formatearDecimal(riesgo.horas[id], " h")] as const,
  );
  return (
    <div className="factor-detalle riesgos-detalle">
      <section className="factor-panel-section">
        <h3>Identificación</h3>
        <dl className="factor-detalle__datos">
          <div>
            <dt>Factor de riesgo</dt>
            <dd className="factor-detalle__nombre">{riesgo.nombre}</dd>
          </div>
        </dl>
      </section>
      <section className="factor-panel-section">
        <h3>
          {riesgo.esIA
            ? "Comentarios y mitigación generados por IA"
            : "Comentarios"}
        </h3>
        <div className="factor-detalle__comentario">
          {riesgo.comentarios || "—"}
        </div>
      </section>
      <section className="factor-panel-section">
        <h3>Distribución por disciplina / equipo</h3>
        <CalculoResumenFactor
          datos={distribucion}
          total="Total Horas Riesgo"
          horas={formatearDecimal(totalPorRiesgo(riesgo.horas), " h")}
          leyenda="Total = Gestión + Desarrollo + Calidad + ITO"
        />
      </section>
    </div>
  );
}
