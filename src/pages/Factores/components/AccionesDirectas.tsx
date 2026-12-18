import Etiqueta from "@/components/Etiqueta/Etiqueta";
import Icon from "@/components/Icon/Icon";

export interface AccionesDirectas {
  eliminarId: string | null;
  onVer: (id: string) => void;
  onEditar: (id: string) => void;
  onEliminar: (id: string) => void;
}

export function AccionesFila({
  factor,
  onVer,
  onEditar,
  onEliminar,
}: AccionesDirectas & { factor: { id: string; nombre: string } }) {
  return (
    <td className="estaticos-tabla__celda-acciones">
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
          className="estaticos-eliminar"
          aria-label={"Eliminar " + factor.nombre}
          title={"Eliminar " + factor.nombre}
          onClick={() => onEliminar(factor.id)}
        >
          <Icon name="trash" size={14} />
        </button>
      </div>
    </td>
  );
}

export function NombreFactor({
  factor,
}: {
  factor: { nombre: string; origen: string };
}) {
  return (
    <th
      scope="row"
      className={
        "estaticos-tabla__nombre" +
        (factor.nombre.length > 58 ? " estaticos-tabla__nombre--largo" : "")
      }
    >
      <span>{factor.nombre}</span>
      {factor.origen === "IA" && <Etiqueta variante="ia" />}
    </th>
  );
}
