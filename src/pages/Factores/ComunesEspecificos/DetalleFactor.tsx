import type { Factor } from "@/models/Factores/Factor";
import CalculoFactor from "@/pages/Factores/ComunesEspecificos/CalculoFactor";
import { formatearPorcentajeFactor } from "@/pages/Factores/Factores/utils/formatosFactores";
import { NOMBRES_GRUPO_FACTOR } from "@/pages/Factores/ComunesEspecificos/utils/factorFormulario";

export default function DetalleFactor({
  factor,
  base,
}: {
  factor: Factor;
  base: number;
}) {
  return (
    <div className="factor-detalle">
      <section className="factor-panel-section">
        <h3>Identificación</h3>
        <dl className="factor-detalle__datos">
          <div>
            <dt>Nombre</dt>
            <dd className="factor-detalle__nombre">{factor.nombre}</dd>
          </div>
          <div>
            <dt>Grupo</dt>
            <dd>{NOMBRES_GRUPO_FACTOR[factor.grupo]}</dd>
          </div>
          <div>
            <dt>Descripción</dt>
            <dd>{factor.descripcion || "—"}</dd>
          </div>
        </dl>
      </section>
      <section className="factor-panel-section">
        <h3>Porcentaje y distribución</h3>
        <dl className="factor-detalle__datos factor-detalle__distribucion">
          <div className="factor-detalle__full">
            <dt>Porcentaje sobre base</dt>
            <dd>{formatearPorcentajeFactor(factor.porcentajeBase)}</dd>
          </div>
          <div>
            <dt>Equipo Desarrollo</dt>
            <dd>{formatearPorcentajeFactor(factor.porcentajeDesarrollo)}</dd>
          </div>
          <div>
            <dt>Equipo Calidad</dt>
            <dd>{formatearPorcentajeFactor(factor.porcentajeCalidad)}</dd>
          </div>
        </dl>
      </section>
      <section className="factor-panel-section">
        <h3>Comentarios y notas</h3>
        <div className="factor-detalle__comentario">
          {factor.comentario || "—"}
        </div>
      </section>
      <CalculoFactor datos={factor} base={base} modo="detalle" />
    </div>
  );
}
