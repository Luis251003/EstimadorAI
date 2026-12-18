import type { Requerimiento } from "@/models/Requerimientos/Requerimiento";
import { formatearDecimal, formatearEntero } from "@/utils/formatosEstimacion";

interface CalculoRequerimientoProps {
  /** `null` mientras el borrador no tenga con qué calcular. */
  medidas: Pick<
    Requerimiento,
    "tamanio" | "tamanioTotal" | "productividad" | "esfuerzo"
  > | null;
  detalle?: boolean;
}

export default function CalculoRequerimiento({
  medidas,
  detalle = false,
}: CalculoRequerimientoProps) {
  return (
    <section className="req-panel-section">
      <h3>Cálculo</h3>
      <div className="req-calculo" aria-live="polite" aria-atomic="true">
        <dl>
          <div>
            <dt>Tamaño base</dt>
            <dd>{formatearEntero(medidas?.tamanio ?? null)}</dd>
          </div>
          <div>
            <dt>Tamaño total</dt>
            <dd>{formatearEntero(medidas?.tamanioTotal ?? null)}</dd>
          </div>
          <div>
            <dt>Productividad aplicada</dt>
            <dd>{medidas?.productividad ?? "—"}</dd>
          </div>
          <div className="req-calculo__esfuerzo">
            <dt>{detalle ? "Esfuerzo" : "Esfuerzo (h)"}</dt>
            <dd>{formatearDecimal(medidas?.esfuerzo ?? null, " h")}</dd>
          </div>
        </dl>
        <p>Esfuerzo = Tamaño total ÷ Productividad</p>
      </div>
    </section>
  );
}