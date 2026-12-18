import type { ReactNode } from "react";
import Icon from "@/components/Icon/Icon";
import type { Requerimiento } from "@/models/Requerimientos/Requerimiento";
import type { TotalesRequerimientos } from "@/utils/calculoRequerimientos";
import FilaRequerimiento from "@/pages/Requerimientos/components/FilaRequerimiento";
import {
  formatearEsfuerzo,
  formatearTamano,
} from "@/pages/Requerimientos/utils/formatosRequerimientos";

interface Props {
  requerimientos: readonly Requerimiento[];
  totales: TotalesRequerimientos;
  sinResultados: ReactNode;
  onVer: (id: string) => void;
  onEditar: (id: string) => void;
  onEliminar: (id: string) => void;
}
export default function TablaRequerimientos({
  requerimientos,
  totales,
  sinResultados,
  onVer,
  onEditar,
  onEliminar,
}: Props) {
  
  return (
    <div
      className="requerimientos-tabla-scroll"
      role="region"
      aria-label="Tabla de requerimientos"
      tabIndex={0}
    >
      <table className="requerimientos-tabla">
        <thead>
          <tr>
            <th scope="col">Código</th>
            <th scope="col">Requerimiento</th>
            <th scope="col">Compl. código</th>
            <th scope="col">Compl. requerim.</th>
            <th scope="col">Usabilidad</th>
            <th scope="col" className="requerimientos-tabla__calculado">
              <span>
                <Icon name="ruler" size={11} />
                Tamaño base
              </span>
            </th>
            <th scope="col" className="requerimientos-tabla__calculado">
              <span>
                <Icon name="ruler" size={11} />
                Tamaño total
              </span>
            </th>
            <th scope="col" className="requerimientos-tabla__calculado">
              <span>
                <Icon name="clock" size={11} />
                Esfuerzo (h)
              </span>
            </th>
            <th scope="col">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {requerimientos.length ? (
            requerimientos.map((requerimiento) => (
              <FilaRequerimiento
                key={requerimiento.id}
                requerimiento={requerimiento}
                onVer={() => onVer(requerimiento.id)}
                onEditar={() => onEditar(requerimiento.id)}
                onEliminar={() => onEliminar(requerimiento.id)}
              />
            ))
          ) : (
            <tr>
              <td colSpan={9} className="requerimientos-tabla__sin-resultados">
                {sinResultados}
              </td>
            </tr>
          )}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" colSpan={5}>
              Totales
            </th>
            <td>{formatearTamano(totales.tamanoBase)}</td>
            <td>{formatearTamano(totales.tamanoTotal)}</td>
            <td className="requerimientos-tabla__total-esfuerzo">
              {formatearEsfuerzo(totales.esfuerzo, true)}
            </td>
            <td />
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
