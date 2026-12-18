import Button from "@/components/Button/Button";
import Modal from "@/components/Modal/Modal";
export default function ConfirmarRegeneracionModal({
  onConfirm,
  onKeep,
}: {
  onConfirm: () => void;
  onKeep: () => void;
}) {
  return (
    <Modal
      title="Regenerar"
      titleIcon="alert"
      className="modal--regenerate"
      onClose={onKeep}
      footer={
        <>
          <Button onClick={onKeep}>Mantener los actuales</Button>
          <Button variant="primary" onClick={onConfirm}>
            Regenerar
          </Button>
        </>
      }
    >
      <p>
        Regenerar reemplazará los requerimientos actuales, incluidas tus
        ediciones y los que agregaste.
      </p>
    </Modal>
  );
}
