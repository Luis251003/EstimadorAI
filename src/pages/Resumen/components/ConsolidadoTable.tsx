import { useId } from "react";
import TablaHoras from "@/components/TablaHoras/TablaHoras";
import { DISCIPLINAS_RESUMEN, ORDEN_COLUMNAS } from "@/config/resumen";
import type {
  ResumenRow,
  ResumenTotals,
} from "@/models/Resumen/ResumenEstimacion";
import { formatearHoras } from "@/utils/formatosEstimacion";

const numero = "tabla-horas__numero";

export default function ConsolidadoTable({
  filas,
  totales,
}: {
  filas: readonly ResumenRow[];
  totales: ResumenTotals;
}) {
  const tituloId = useId();
  return (
    <section className="resumen-tarjeta" aria-labelledby={tituloId}>
      <div className="resumen-tarjeta__encabezado">
        <h2 id={tituloId}>Consolidado de Esfuerzo (En Horas)</h2>
        <p>
          Valores de solo lectura calculados automáticamente desde
          Requerimientos y Factores de Ajuste.
        </p>
      </div>
      <TablaHoras tituloId={tituloId} className="resumen-tabla">
        <colgroup>
          <col className="resumen-tabla__concepto" />
          <col className="resumen-tabla__col-total" />
          {ORDEN_COLUMNAS.map((id) => (
            <col key={id} className={"resumen-tabla__col-" + id} />
          ))}
        </colgroup>
        <thead>
          <tr>
            <th scope="col">Concepto / Origen</th>
            <th scope="col" className={numero}>
              Total (Horas)
            </th>
            {ORDEN_COLUMNAS.map((id) => (
              <th key={id} scope="col" className={numero}>
                {DISCIPLINAS_RESUMEN[id].columna}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {filas.map((fila) => (
            <tr key={fila.id}>
              <th scope="row">{fila.concepto}</th>
              <td className={numero + " resumen-tabla__total"}>
                {formatearHoras(fila.total)}
              </td>
              {ORDEN_COLUMNAS.map((id) => (
                <td
                  key={id}
                  className={
                    numero + (fila.horas[id] ? "" : " resumen-tabla__cero")
                  }
                >
                  {formatearHoras(fila.horas[id])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">TOTAL GENERAL</th>
            <td className={numero + " resumen-tabla__total"}>
              {formatearHoras(totales.total)}
            </td>
            {ORDEN_COLUMNAS.map((id) => (
              <td key={id} className={numero}>
                {formatearHoras(totales.horas[id])}
              </td>
            ))}
          </tr>
        </tfoot>
      </TablaHoras>
    </section>
  );
}
