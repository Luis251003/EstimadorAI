import Etiqueta from "@/components/Etiqueta/Etiqueta";
import Icon from "@/components/Icon/Icon";
import type { ActividadTesting } from "@/models/Factores/Testing/Testing";
import EliminarActividadTesting from "@/pages/Factores/Testing/EliminarActividadTesting";
import {
  formatearHorasFactor,
  formatearPorcentajeFactor,
} from "@/pages/Factores/Factores/utils/formatosFactores";
import type {
  calcularTesting,
  FilaCalculadaTesting,
} from "@/utils/calculoTesting";

interface Acciones {
  onVer: (id: string) => void;
  onEditar: (id: string) => void;
  onEliminar: (id: string) => void;
}

function FilaTesting({
  actividad,
  calculo,
  bloquearEliminar,
  onVer,
  onEditar,
  onEliminar,
}: Acciones & {
  actividad: ActividadTesting;
  calculo: FilaCalculadaTesting | undefined;
  bloquearEliminar: boolean;
}) {
  const { id, nombre, metodo, parametro } = actividad;
  const base = formatearHorasFactor(calculo?.base ?? null);
  const textoBase =
    metodo === "fijo"
      ? "Horas fijas"
      : (metodo === "desarrollo" ? "Base Desarrollo" : "Sobre UAT 1") +
        " (" +
        base +
        ")";
  return (
    <tr>
      <th scope="row" className="factores-tabla__nombre">
        <strong>{nombre}</strong>
        {actividad.origen === "IA" && <Etiqueta variante="ia" />}
      </th>
      <td className="testing-tabla__base">{textoBase}</td>
      <td className="testing-tabla__porcentaje">
        {metodo === "fijo" ? "—" : formatearPorcentajeFactor(parametro)}
      </td>
      <td className="factores-tabla__numero factores-tabla__calculado">
        {formatearHorasFactor(calculo?.horas ?? null)}
      </td>
      <td>
        <div className="factores-tabla__acciones">
          <button
            type="button"
            aria-label={"Ver detalle de " + nombre}
            title={"Ver detalle de " + nombre}
            onClick={() => onVer(id)}
          >
            <Icon name="eye" size={14} />
          </button>
          <button
            type="button"
            aria-label={"Editar " + nombre}
            title={"Editar " + nombre}
            onClick={() => onEditar(id)}
          >
            <Icon name="edit" size={14} />
          </button>
          <EliminarActividadTesting
            nombre={nombre}
            bloqueado={bloquearEliminar}
            onClick={() => onEliminar(id)}
          />
        </div>
      </td>
    </tr>
  );
}

function TotalesTesting({ total }: { total: number | null }) {
  return (
    <tr>
      <th scope="row">Total Testing</th>
      <td />
      <td className="testing-tabla__porcentaje">—</td>
      <td className="factores-tabla__numero testing-tabla__total">
        {formatearHorasFactor(total)}
      </td>
      <td />
    </tr>
  );
}

export default function TablaActividadesTesting({
  actividades,
  calculo,
  ...acciones
}: Acciones & {
  actividades: readonly ActividadTesting[];
  calculo: ReturnType<typeof calcularTesting>;
}) {
  const hayDependientes = actividades.some(
    (actividad) => actividad.metodo === "uat1",
  );
  return (
    <div className="factores-tabla-scroll">
      <table
        className="factores-tabla testing-tabla"
        aria-label="Actividades de Testing"
      >
        <colgroup>
          <col />
          <col />
          <col />
          <col />
          <col />
        </colgroup>
        <thead>
          <tr>
            <th scope="col">Actividad / Factor</th>
            <th scope="col">Base de Cálculo</th>
            <th scope="col" className="testing-tabla__porcentaje">
              % Aplicado
            </th>
            <th scope="col" className="factores-tabla__numero">
              Valor (Horas)
            </th>
            <th scope="col" className="factores-tabla__acciones-titulo">
              Acciones
            </th>
          </tr>
        </thead>
        <tbody>
          {actividades.map((actividad, indice) => (
            <FilaTesting
              key={actividad.id}
              actividad={actividad}
              calculo={calculo.filas[indice]}
              bloquearEliminar={actividad.referenciaUat1 && hayDependientes}
              {...acciones}
            />
          ))}
        </tbody>
        <tfoot>
          <TotalesTesting total={calculo.total} />
        </tfoot>
      </table>
    </div>
  );
}
