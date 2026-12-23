import { METODOS_TESTING } from "@/config/testing";
import type { ActividadTesting } from "@/models/Factores/Testing/Testing";
import CalculoResumenFactor from "@/pages/Factores/Factores/components/CalculoResumenFactor";
import {
  formatearHorasFactor,
  formatearPorcentajeFactor,
} from "@/pages/Factores/Factores/utils/formatosFactores";
import type { FilaCalculadaTesting } from "@/utils/calculoTesting";

export default function DetalleTesting({
  actividad,
  calculo,
}: {
  actividad: ActividadTesting;
  calculo?: FilaCalculadaTesting;
}) {
  const { metodo, nombre, parametro, origen, comentario } = actividad;
  const porcentaje = formatearPorcentajeFactor(parametro);
  const base = formatearHorasFactor(calculo?.base ?? null);
  const horas = formatearHorasFactor(calculo?.horas ?? null);
  // TODO: confirmar los textos de cálculo para Base de Desarrollo y Horas fijas.
  const datos = {
    desarrollo: [
      ["Esfuerzo base de Desarrollo", base],
      ["Porcentaje aplicado", porcentaje],
    ],
    uat1: [
      ["Horas UAT 1 (Referencia)", base],
      ["Porcentaje de impacto", porcentaje],
    ],
    fijo: [["Horas fijas ingresadas", horas]],
  } as const;
  const leyendas = {
    desarrollo: "Valor (Horas) = Esfuerzo base × % Aplicado",
    uat1: "Valor (Horas) = Horas UAT 1 × % Impacto",
    fijo: "Valor (Horas) = Horas fijas ingresadas",
  };

  return (
    <div className="factor-detalle">
      <section className="factor-panel-section">
        <h3>Configuración del factor</h3>
        <dl className="factor-detalle__datos factor-detalle__distribucion">
          <div className="factor-detalle__full">
            <dt>Actividad / Factor</dt>
            <dd className="factor-detalle__nombre">{nombre}</dd>
          </div>
          <div>
            <dt>Método de cálculo</dt>
            <dd className="factor-detalle__nombre">
              {METODOS_TESTING[metodo]}
            </dd>
          </div>
          {metodo !== "fijo" && (
            <div>
              <dt>Porcentaje aplicado</dt>
              <dd className="factor-detalle__nombre">{porcentaje}</dd>
            </div>
          )}
        </dl>
      </section>
      <section className="factor-panel-section">
        {/* TODO: confirmar el título «Comentarios» para actividades manuales. */}
        <h3>
          {origen === "IA" ? "Comentarios generados por IA" : "Comentarios"}
        </h3>
        <div className="factor-detalle__comentario">{comentario || "—"}</div>
      </section>
      <section className="factor-panel-section">
        <h3>Cálculo de esfuerzo</h3>
        <CalculoResumenFactor
          datos={datos[metodo]}
          total={"Valor Total " + nombre}
          horas={horas}
          leyenda={leyendas[metodo]}
        />
      </section>
    </div>
  );
}
