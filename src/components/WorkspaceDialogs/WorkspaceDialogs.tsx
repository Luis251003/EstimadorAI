import Button from "@/components/Button/Button";
import Modal from "@/components/Modal/Modal";
import DraftModal from "@/components/DraftModal/DraftModal";
import type { useWorkspaceActions } from "@/hooks/useWorkspaceActions";
import "@/components/WorkspaceDialogs/WorkspaceDialogs.css";
export default function WorkspaceDialogs({
  actions,
}: {
  actions: ReturnType<typeof useWorkspaceActions>;
}) {
  return (
    <>
      {actions.pending && (
        <Modal
          title="Tienes cambios sin guardar"
          description="¿Qué deseas hacer con los cambios realizados en la estimación actual antes de continuar?"
          className="modal--confirmation"
          showClose={false}
          onClose={actions.cancel}
          closeDisabled={actions.saving}
          footer={
            <>
              <Button disabled={actions.saving} onClick={actions.cancel}>
                Cancelar
              </Button>
              <Button
                className="button--danger-text"
                disabled={actions.saving}
                onClick={actions.discardAndContinue}
              >
                Descartar
              </Button>
              <Button
                variant="primary"
                icon="save"
                disabled={actions.saving}
                onClick={() => void actions.saveAndContinue()}
              >
                Guardar
              </Button>
            </>
          }
        >
          {actions.error ? (
            <p className="workspace-error" role="alert">
              {actions.error}
            </p>
          ) : null}
        </Modal>
      )}
      {actions.draftsOpen && (
        <DraftModal
          onClose={actions.closeDrafts}
          onLoad={actions.load}
          onDelete={actions.deleteDraft}
          currentDraftId={actions.currentDraftId}
        />
      )}
    </>
  );
}
