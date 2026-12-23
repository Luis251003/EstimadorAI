import type { DatosFactor } from "@/models/Factores/Factor";
import { calcularFactor } from "@/utils/calculoFactores";
import {
  formatearHorasFactor,
  formatearPorcentajeFactor,
} from "@/pages/Factores/Factores/utils/formatosFactores";

interface CalculoFactorProps {
  datos: DatosFactor;
  base: number;
  modo: "detalle" | "agregar" | "editar";
}
const horas = (valor: number | undefined): string =>
  formatearHorasFactor(valor ?? null);

export default function CalculoFactor({
  datos,
  base,
  modo,
}: CalculoFactorProps) {
  const calculo = calcularFactor(datos, base);
  const detalle = modo === "detalle";
  return (
    <section className="factor-panel-section">
      <h3>{detalle ? "Cálculo" : "Cálculo en vivo"}</h3>
      <div className="factor-calculo" aria-live="polite" aria-atomic="true">
        <dl>
          <div>
            <dt>Esfuerzo base de Desarrollo</dt>
            <dd>{horas(base)}</dd>
          </div>
          {detalle && (
            <div>
              <dt>Porcentaje aplicado</dt>
              <dd>{formatearPorcentajeFactor(datos.porcentajeBase)}</dd>
            </div>
          )}
          <div className="factor-calculo__total">
            <dt>Valor total del factor</dt>
            <dd>{horas(calculo?.valorHoras)}</dd>
          </div>
          {!detalle && modo === "editar" && (
            <>
              <div>
                <dt>Horas Equipo Desarrollo</dt>
                <dd>{horas(calculo?.horasDesarrollo)}</dd>
              </div>
              <div>
                <dt>Horas Equipo Calidad</dt>
                <dd>{horas(calculo?.horasCalidad)}</dd>
              </div>
            </>
          )}
          {modo === "agregar" && (
            <div>
              <dt>Horas Desarrollo / Calidad</dt>
              <dd>
                {calculo
                  ? horas(calculo.horasDesarrollo) +
                    " / " +
                    horas(calculo.horasCalidad)
                  : "—"}
              </dd>
            </div>
          )}
        </dl>
        {detalle && (
          <>
            <div className="factor-calculo__equipos">
              <div>
                <span>Horas Desarrollo ({datos.porcentajeDesarrollo}%)</span>
                <strong>{horas(calculo?.horasDesarrollo)}</strong>
              </div>
              <div>
                <span>Horas Calidad ({datos.porcentajeCalidad}%)</span>
                <strong>{horas(calculo?.horasCalidad)}</strong>
              </div>
            </div>
            <p>Valor = Esfuerzo base × % · Horas equipo = Valor × % Equipo</p>
          </>
        )}
      </div>
    </section>
  );
}
