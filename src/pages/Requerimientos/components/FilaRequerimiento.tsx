import Icon from "@/components/Icon/Icon";
import Etiqueta from "@/components/Etiqueta/Etiqueta";
import ChipComplejidad from "@/components/ChipComplejidad/ChipComplejidad";
import type { Requerimiento } from "@/models/Requerimientos/Requerimiento";
import { validarRequerimiento } from "@/utils/calculoRequerimientos";
import { datosFormulario } from "@/pages/Requerimientos/utils/requerimientoForm";
import {
  formatearEsfuerzo,
  formatearTamano,
} from "@/pages/Requerimientos/utils/formatosRequerimientos";

interface Props {
  requerimiento: Requerimiento;
  onVer: () => void;
  onEditar: () => void;
  onEliminar: () => void;
}
export default function FilaRequerimiento({
  requerimiento,
  onVer,
  onEditar,
  onEliminar,
}: Props) {
  const faltantes = validarRequerimiento(
    datosFormulario(requerimiento),
    requerimiento.plataforma,
  );
  const aviso =
    faltantes.length === 1 && faltantes[0] === "plataforma"
      ? "Falta seleccionar la plataforma"
      : "Datos obligatorios incompletos";
  return (
    <tr>
      <td className="requerimientos-tabla__codigo">{requerimiento.codigo}</td>
      <td className="requerimientos-tabla__nombre">
        <strong>
          {faltantes.length > 0 && (
            <span
              className="requerimientos-tabla__advertencia"
              role="img"
              aria-label={aviso}
              title={aviso}
            >
              <Icon name="alert" size={13} />
            </span>
          )}
          {requerimiento.nombre || "—"}
        </strong>
        <small>
          {requerimiento.lenguaje || "—"} · {requerimiento.plataforma || "—"}{" "}
          <Etiqueta
            variante={requerimiento.origen === "IA" ? "ia" : "manual"}
          />
        </small>
      </td>
      <td>
        <ChipComplejidad complejidad={requerimiento.complejidadCodigo} />
      </td>
      <td>
        <ChipComplejidad complejidad={requerimiento.complejidadRequerimiento} />
      </td>
      <td className="requerimientos-tabla__numero">
        {requerimiento.usabilidad ?? "—"}
      </td>
      <td className="requerimientos-tabla__calculado requerimientos-tabla__numero">
        {formatearTamano(requerimiento.tamanio)}
      </td>
      <td className="requerimientos-tabla__calculado requerimientos-tabla__numero">
        {formatearTamano(requerimiento.tamanioTotal)}
      </td>
      <td className="requerimientos-tabla__calculado requerimientos-tabla__numero">
        {formatearEsfuerzo(requerimiento.esfuerzo)}
      </td>
      <td>
        <div className="requerimientos-tabla__acciones">
          <button
            type="button"
            aria-label={"Ver detalle de " + requerimiento.codigo}
            title={"Ver detalle de " + requerimiento.codigo}
            onClick={onVer}
          >
            <Icon name="eye" size={14} />
          </button>
          <button
            type="button"
            aria-label={"Editar " + requerimiento.codigo}
            title={"Editar " + requerimiento.codigo}
            onClick={onEditar}
          >
            <Icon name="edit" size={14} />
          </button>
          <button
            type="button"
            aria-label={"Eliminar " + requerimiento.codigo}
            title={"Eliminar " + requerimiento.codigo}
            onClick={onEliminar}
          >
            <Icon name="trash" size={14} />
          </button>
        </div>
      </td>
    </tr>
  );
}
