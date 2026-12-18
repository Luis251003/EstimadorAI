import { useId, type ReactNode } from "react";
import Button from "@/components/Button/Button";
import Icon from "@/components/Icon/Icon";
import Modal from "@/components/Modal/Modal";

interface Props {
  titulo: string;
  children: ReactNode;
  ocupado?: boolean;
  error?: string;
  alertdialog?: boolean;
  onClose: () => void;
  onConfirm: () => void;
  className?: string;
}

export default function ConfirmarEliminacion({
  titulo,
  children,
  ocupado = false,
  error,
  alertdialog = false,
  onClose,
  onConfirm,
  className = "",
}: Props) {
  const descripcionId = useId();
  return (
    <Modal
      title={titulo}
      titleIcon="alert"
      tone="danger"
      showClose={false}
      role={alertdialog ? "alertdialog" : "dialog"}
      describedBy={descripcionId}
      className={"modal--confirmation modal--delete " + className}
      closeDisabled={ocupado}
      onClose={onClose}
      footer={
        <>
          <Button autoFocus={alertdialog} disabled={ocupado} onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="danger" disabled={ocupado} onClick={onConfirm}>
            {ocupado && <Icon name="loader" className="spin" size={14} />}
            Eliminar
          </Button>
        </>
      }
    >
      <p id={descripcionId}>{children}</p>
      {error && (
        <p className="modal__delete-error" role="alert">
          {error}
        </p>
      )}
    </Modal>
  );
}
