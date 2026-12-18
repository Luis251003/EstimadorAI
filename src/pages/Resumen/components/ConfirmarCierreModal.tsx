import Button from "@/components/Button/Button";
import Etiqueta from "@/components/Etiqueta/Etiqueta";
import Icon from "@/components/Icon/Icon";
import Modal from "@/components/Modal/Modal";
import { DISCIPLINAS_RESUMEN, ORDEN_COLUMNAS } from "@/config/resumen";
import type { ResumenTotals } from "@/models/Resumen/ResumenEstimacion";
import { formatearHoras } from "@/utils/formatosEstimacion";

export default function ConfirmarCierreModal({
  totales,
  guardando,
  error,
  onClose,
  onConfirm,
}: {
  totales: ResumenTotals;
  guardando: boolean;
  error: string;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const disciplinas = ORDEN_COLUMNAS.map(
    (id) =>
      DISCIPLINAS_RESUMEN[id].nombre + ": " + formatearHoras(totales.horas[id]),
  ).join(" · ");
  const descripcion =
    "Se consolidará un esfuerzo total de " +
    formatearHoras(totales.total) +
    " (" +
    disciplinas +
    ") para calcular el dimensionamiento del equipo y tarifas. Podrás volver a editar los factores en cualquier momento.";

  return (
    <Modal
      title={
        <span>
          ¿Confirmar horas totales <br />y pasar a Roles y Tarifa?
        </span>
      }
      description={descripcion}
      badge={
        <Etiqueta
          variante="fase"
          className="etiqueta--fase resumen-cierre__badge"
        >
          Cierre de etapa Estimación
        </Etiqueta>
      }
      className="modal--confirmation resumen-cierre"
      showClose={false}
      closeDisabled={guardando}
      onClose={onClose}
      footer={
        <>
          <Button disabled={guardando} onClick={onClose}>
            Revisar resumen
          </Button>
          <Button variant="primary" disabled={guardando} onClick={onConfirm}>
            Confirmar y continuar{" "}
            <Icon
              name={guardando ? "loader" : "arrow-right"}
              className={guardando ? "spin" : ""}
              size={15}
            />
          </Button>
        </>
      }
    >
      {error && (
        <p className="resumen-cierre__error" role="alert">
          {error}
        </p>
      )}
    </Modal>
  );
}
