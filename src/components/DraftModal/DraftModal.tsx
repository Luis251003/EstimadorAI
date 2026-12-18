import { useRef, useState } from "react";
import Modal from "@/components/Modal/Modal";
import Button from "@/components/Button/Button";
import Icon from "@/components/Icon/Icon";
import { useBorradores, type DraftItem } from "@/hooks/useBorradores";
import type { Borrador } from "@/models/Borradores/Borrador";
import { routeDefinitions } from "@/routes/routeDefinitions";
import "@/components/DraftModal/DraftModal.css";

export default function DraftModal({
  onClose,
  onLoad,
  onDelete,
  currentDraftId,
}: {
  onClose: () => void;
  onLoad: (draft: Borrador) => void;
  onDelete: (id: string) => void;
  currentDraftId: string;
}) {
  const [query, setQuery] = useState("");
  const [draftToDelete, setDraftToDelete] = useState<DraftItem | null>(null);
  const [deleteError, setDeleteError] = useState("");
  const searchInput = useRef<HTMLInputElement>(null);
  const { state, retry, eliminarIncompatible } = useBorradores(query);
  const dateFormat = new Intl.DateTimeFormat("es-PE", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  function cancelDelete() {
    setDraftToDelete(null);
    setDeleteError("");
  }

  function confirmDelete() {
    if (!draftToDelete) return;
    try {
      if ("motivo" in draftToDelete) eliminarIncompatible(draftToDelete);
      else onDelete(draftToDelete.id);
      cancelDelete();
      retry();
      requestAnimationFrame(() => searchInput.current?.focus());
    } catch (error: unknown) {
      setDeleteError(
        error instanceof Error
          ? error.message
          : "No se pudo eliminar el borrador.",
      );
    }
  }

  return (
    <>
      <Modal
        title="Cargar borrador"
        description="Retoma una estimación donde la dejaste. Los más recientes aparecen primero."
        onClose={onClose}
        wide
        footer={<Button onClick={onClose}>Cancelar</Button>}
      >
        <div className="draft-search">
          <Icon name="search" size={17} />
          <input
            autoFocus
            ref={searchInput}
            aria-label="Buscar borrador"
            placeholder="Buscar por nombre de la estimación..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <div
          className="draft-list"
          aria-live="polite"
          aria-busy={state.status === "loading"}
        >
          {state.status === "loading" ? (
            <div className="draft-empty">
              <Icon name="loader" className="spin" />
              <p>Cargando borradores...</p>
            </div>
          ) : state.status === "error" ? (
            <div className="draft-empty">
              <div className="notice notice--danger">
                <Icon name="alert" />
                {state.message}
              </div>
              <Button onClick={retry}>Reintentar</Button>
            </div>
          ) : state.items.length === 0 ? (
            <div className="draft-empty">
              <Icon name="folder" size={32} />
              <h3>
                {query ? "No encontramos borradores" : "Aún no hay borradores"}
              </h3>
              <p>
                {query
                  ? "Prueba con otro nombre."
                  : "Guarda tu estimación como borrador para retomarla aquí."}
              </p>
            </div>
          ) : (
            state.items.map((draft, index) => (
              <div
                className="draft-row"
                key={
                  "motivo" in draft ? `aviso-${index}` : `borrador-${draft.id}`
                }
              >
                {"motivo" in draft ? (
                  <div
                    className="draft-item draft-item--blocked"
                    aria-disabled="true"
                  >
                    <span className="draft-item__icon">
                      <Icon name="alert" />
                    </span>
                    <span className="draft-item__copy">
                      <strong>{draft.nombre}</strong>
                      {draft.actualizadoEn && (
                        <small>
                          {dateFormat.format(new Date(draft.actualizadoEn))}
                        </small>
                      )}
                      <small className="draft-item__warning">
                        {draft.motivo}
                      </small>
                    </span>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="draft-item"
                    onClick={() => onLoad(draft)}
                  >
                    <span className="draft-item__icon">
                      <Icon name="document" />
                    </span>
                    <span className="draft-item__copy">
                      <strong>{draft.nombre}</strong>
                      <small>
                        {routeDefinitions.find(
                          (route) => route.id === draft.estimacion.etapaActual,
                        )?.label ?? "Análisis"}{" "}
                        · {dateFormat.format(new Date(draft.actualizadoEn))}
                      </small>
                    </span>
                    <span className="pill">Borrador</span>
                    <Icon name="arrow-right" size={17} />
                  </button>
                )}
                <button
                  type="button"
                  className="icon-button draft-row__delete"
                  aria-label={"Eliminar borrador " + draft.nombre}
                  title="Eliminar borrador"
                  onClick={() => setDraftToDelete(draft)}
                >
                  <Icon name="trash" size={17} />
                </button>
              </div>
            ))
          )}
        </div>
      </Modal>
      {draftToDelete && (
        <Modal
          title="¿Eliminar borrador?"
          description={
            "Se eliminará permanentemente «" +
            draftToDelete.nombre +
            "»." +
            ("id" in draftToDelete && draftToDelete.id === currentDraftId
              ? " También se cerrará la estimación abierta."
              : "")
          }
          titleIcon="alert"
          tone="danger"
          showClose={false}
          className="modal--confirmation"
          onClose={cancelDelete}
          footer={
            <>
              <Button onClick={cancelDelete}>Cancelar</Button>
              <Button variant="danger" onClick={confirmDelete}>
                Eliminar
              </Button>
            </>
          }
        >
          {deleteError && (
            <div className="notice notice--danger" role="alert">
              {deleteError}
            </div>
          )}
        </Modal>
      )}
    </>
  );
}
