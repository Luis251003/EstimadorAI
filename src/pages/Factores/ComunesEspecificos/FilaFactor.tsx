import Etiqueta from "@/components/Etiqueta/Etiqueta";
import Icon from "@/components/Icon/Icon";
import type { Factor } from "@/models/Factores/Factor";
import {
  formatearHorasFactor,
  formatearPorcentajeFactor,
} from "@/pages/Factores/Factores/utils/formatosFactores";
import { calcularFactor } from "@/utils/calculoFactores";

interface FilaFactorProps {
  factor: Factor;
  base: number;
  onVer: (id: string) => void;
  onEditar: (id: string) => void;
  onEliminar: (id: string) => void;
}

export default function FilaFactor({
  factor,
  base,
  onVer,
  onEditar,
  onEliminar,
}: FilaFactorProps) {
  const calculo = calcularFactor(factor, base);
  return (
    <tr>
      <th scope="row" className="factores-tabla__nombre">
        <strong>{factor.nombre}</strong>
        {factor.origen === "IA" && <Etiqueta variante="ia">IA</Etiqueta>}
      </th>
      <td className="factores-tabla__numero">
        {formatearPorcentajeFactor(factor.porcentajeBase)}
      </td>
      <td className="factores-tabla__numero factores-tabla__calculado">
        {formatearHorasFactor(calculo?.valorHoras ?? null)}
      </td>
      <td className="factores-tabla__numero factores-tabla__distribucion">
        {formatearPorcentajeFactor(factor.porcentajeDesarrollo)}
      </td>
      <td className="factores-tabla__numero factores-tabla__calculado">
        {formatearHorasFactor(calculo?.horasDesarrollo ?? null)}
      </td>
      <td className="factores-tabla__numero factores-tabla__distribucion">
        {formatearPorcentajeFactor(factor.porcentajeCalidad)}
      </td>
      <td className="factores-tabla__numero factores-tabla__calculado">
        {formatearHorasFactor(calculo?.horasCalidad ?? null)}
      </td>
      <td>
        <div className="factores-tabla__acciones">
          <button
            type="button"
            aria-label={"Ver detalle de " + factor.nombre}
            title={"Ver detalle de " + factor.nombre}
            onClick={() => onVer(factor.id)}
          >
            <Icon name="eye" size={14} />
          </button>
          <button
            type="button"
            aria-label={"Editar " + factor.nombre}
            title={"Editar " + factor.nombre}
            onClick={() => onEditar(factor.id)}
          >
            <Icon name="edit" size={14} />
          </button>
          <button
            type="button"
            aria-label={"Eliminar " + factor.nombre}
            title={"Eliminar " + factor.nombre}
            onClick={() => onEliminar(factor.id)}
          >
            <Icon name="trash" size={14} />
          </button>
        </div>
      </td>
    </tr>
  );
}
