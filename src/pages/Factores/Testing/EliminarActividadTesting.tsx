import Button from "@/components/Button/Button";
import Icon from "@/components/Icon/Icon";
import { AVISO_ELIMINAR_UAT1 } from "@/services/factores/testingService";

interface Props {
  nombre: string;
  bloqueado: boolean;
  detalle?: boolean;
  onClick: () => void;
}

export default function EliminarActividadTesting({
  nombre,
  bloqueado,
  detalle = false,
  onClick,
}: Props) {
  const etiqueta = "Eliminar " + nombre;
  const boton = detalle ? (
    <Button
      icon="trash"
      className="button--danger-text"
      disabled={bloqueado}
      onClick={onClick}
    >
      Eliminar
    </Button>
  ) : (
    <button
      type="button"
      className="testing-eliminar"
      aria-label={etiqueta}
      disabled={bloqueado}
      onClick={onClick}
    >
      <Icon name="trash" size={14} />
    </button>
  );

  return bloqueado ? (
    <span
      className="testing-eliminar__bloqueado"
      title={AVISO_ELIMINAR_UAT1}
      tabIndex={0}
      aria-label={etiqueta + ". " + AVISO_ELIMINAR_UAT1}
    >
      {boton}
    </span>
  ) : (
    boton
  );
}
