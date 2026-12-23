import Etiqueta from "@/components/Etiqueta/Etiqueta";
import Icon, { type IconName } from "@/components/Icon/Icon";
import { DISCIPLINAS_RIESGO } from "@/config/riesgos";
import type { RiskFactor } from "@/models/Factores/Riesgos/Riesgos";
import { calcularTotalesRiesgos, totalPorRiesgo } from "@/utils/calculoRiesgos";
import { formatearDecimal } from "@/utils/formatosEstimacion";

export type AccionRiesgo = "detalle" | "editar" | "eliminar";
const acciones = [
  { id: "detalle", etiqueta: "Ver detalle de", icono: "eye" },
  { id: "editar", etiqueta: "Editar", icono: "edit" },
  { id: "eliminar", etiqueta: "Eliminar", icono: "trash" },
] as const satisfies readonly {
  id: AccionRiesgo;
  etiqueta: string;
  icono: IconName;
}[];

interface Props {
  riesgos: readonly RiskFactor[];
  totales: ReturnType<typeof calcularTotalesRiesgos>;
  idParaEliminar: string | null;
  tituloId: string;
  onAccion: (accion: AccionRiesgo, id: string) => void;
}

export default function TablaRiesgos({
  riesgos,
  totales,
  idParaEliminar,
  tituloId,
  onAccion,
}: Props) {
  return (
    <div
      className="factores-tabla-scroll"
      role="region"
      aria-labelledby={tituloId}
      tabIndex={0}
    >
      <table
        className="factores-tabla riesgos-tabla"
        aria-labelledby={tituloId}
      >
        <colgroup>
          <col className="riesgos-tabla__factor" />
          <col />
          {DISCIPLINAS_RIESGO.map(({ id }) => (
            <col key={id} />
          ))}
          <col className="riesgos-tabla__col-acciones" />
        </colgroup>
        <thead>
          <tr>
            <th scope="col">Factor de Riesgo</th>
            <th scope="col" className="factores-tabla__numero">
              Horas Totales
            </th>
            {DISCIPLINAS_RIESGO.map(({ id, columna }) => (
              <th key={id} scope="col" className="factores-tabla__numero">
                {columna}
              </th>
            ))}
            <th scope="col" className="factores-tabla__acciones-titulo">
              Acciones
            </th>
          </tr>
        </thead>
        <tbody>
          {riesgos.map((riesgo) => {
            const total = totalPorRiesgo(riesgo.horas);
            return (
              <tr
                key={riesgo.id}
                className={
                  riesgo.id === idParaEliminar
                    ? "riesgos-tabla__fila-seleccionada"
                    : undefined
                }
              >
                <th scope="row" className="factores-tabla__nombre">
                  <strong>{riesgo.nombre}</strong>
                  {riesgo.esIA && <Etiqueta variante="ia" />}
                </th>
                <td
                  className={
                    "factores-tabla__numero " +
                    (total ? "riesgos-tabla__positivo" : "riesgos-tabla__cero")
                  }
                >
                  {formatearDecimal(total, " h")}
                </td>
                {DISCIPLINAS_RIESGO.map(({ id }) => (
                  <td
                    key={id}
                    className={
                      "factores-tabla__numero " +
                      (riesgo.horas[id]
                        ? "riesgos-tabla__positivo"
                        : "riesgos-tabla__cero")
                    }
                  >
                    {formatearDecimal(riesgo.horas[id])}
                  </td>
                ))}
                <td>
                  <div className="factores-tabla__acciones">
                    {acciones.map(({ id, etiqueta, icono }) => {
                      const nombre = etiqueta + " " + riesgo.nombre;
                      return (
                        <button
                          key={id}
                          type="button"
                          aria-label={nombre}
                          title={nombre}
                          className={
                            id === "eliminar"
                              ? "riesgos-tabla__eliminar"
                              : undefined
                          }
                          onClick={() => onAccion(id, riesgo.id)}
                        >
                          <Icon name={icono} size={14} />
                        </button>
                      );
                    })}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">Total Esfuerzo Riesgos</th>
            <td className="factores-tabla__numero riesgos-tabla__total">
              {formatearDecimal(totales.total, " h")}
            </td>
            {DISCIPLINAS_RIESGO.map(({ id }) => (
              <td key={id} className="factores-tabla__numero">
                {formatearDecimal(totales.disciplinas[id], " h")}
              </td>
            ))}
            <td />
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
