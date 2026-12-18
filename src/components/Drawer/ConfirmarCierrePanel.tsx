import Button from "@/components/Button/Button";
import Modal from "@/components/Modal/Modal";

export default function ConfirmarCierrePanel({
  onKeep,
  onDiscard,
}: {
  onKeep: () => void;
  onDiscard: () => void;
}) {
  return (
    <Modal
      title="Tienes cambios sin guardar"
      className="modal--confirmation"
      showClose={false}
      onClose={onKeep}
      footer={
        <>
          <Button onClick={onKeep}>Seguir editando</Button>
          <Button className="button--danger-text" onClick={onDiscard}>
            Descartar cambios
          </Button>
        </>
      }
    >
      {null}
    </Modal>
  );
}
