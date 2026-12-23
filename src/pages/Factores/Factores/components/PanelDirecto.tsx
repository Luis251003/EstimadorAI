import { useId, useState, type ReactNode } from "react";
import Button from "@/components/Button/Button";
import ConfirmarCierrePanel from "@/components/Drawer/ConfirmarCierrePanel";
import Drawer from "@/components/Drawer/Drawer";
import Etiqueta from "@/components/Etiqueta/Etiqueta";
import Icon from "@/components/Icon/Icon";
import "./PanelFactor.css";

interface PanelProps {
  children: ReactNode;
  titulo: string;
  onClose: () => void;
}

export function DetalleDirecto({
  children,
  titulo,
  descripcion,
  ia,
  onClose,
  onEdit,
  onDelete,
}: PanelProps & {
  descripcion?: string;
  ia: boolean;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <Drawer
      className="factor-drawer estaticos-drawer"
      onClose={onClose}
      title={
        <span className="estaticos-detalle__titulo">
          {titulo}
          {ia && <Etiqueta variante="ia" />}
        </span>
      }
      {...(descripcion ? { description: descripcion } : {})}
      footer={
        <div className="factor-panel-footer">
          <Button
            icon="trash"
            className="button--danger-text"
            onClick={onDelete}
          >
            Eliminar
          </Button>
          <Button variant="primary" onClick={onEdit}>
            Editar
          </Button>
        </div>
      }
    >
      <div className="factor-detalle">{children}</div>
    </Drawer>
  );
}

export function PanelDirecto({
  children,
  titulo,
  accion,
  valido,
  cambios,
  onClose,
  onSave,
}: PanelProps & {
  accion: string;
  valido: boolean;
  cambios: boolean;
  onSave: () => Promise<void>;
}) {
  const id = useId();
  const [confirmar, setConfirmar] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const cerrar = () => (cambios ? setConfirmar(true) : onClose());

  async function guardar() {
    if (!valido || guardando) return;
    setGuardando(true);
    setError("");
    try {
      await onSave();
      onClose();
    } catch (e: unknown) {
      setError(
        e instanceof Error ? e.message : "No se pudieron guardar los cambios.",
      );
    } finally {
      setGuardando(false);
    }
  }

  return (
    <>
      <Drawer
        title={titulo}
        onClose={cerrar}
        closeDisabled={guardando}
        className="factor-drawer estaticos-drawer"
        footer={
          <div className="factor-panel-footer">
            <Button disabled={guardando} onClick={cerrar}>
              Cancelar
            </Button>
            <Button
              variant="primary"
              type="submit"
              form={id}
              disabled={!valido || guardando}
            >
              {guardando && <Icon name="loader" className="spin" size={14} />}
              {accion}
            </Button>
          </div>
        }
      >
        <form
          id={id}
          noValidate
          className="factor-form form-directo"
          onSubmit={(event) => {
            event.preventDefault();
            void guardar();
          }}
        >
          <fieldset disabled={guardando}>{children}</fieldset>
          {error && (
            <div className="factor-panel-error" role="alert">
              <p>{error}</p>
              <Button disabled={!valido || guardando} type="submit">
                Reintentar
              </Button>
            </div>
          )}
        </form>
      </Drawer>
      {confirmar && (
        <ConfirmarCierrePanel
          onKeep={() => setConfirmar(false)}
          onDiscard={onClose}
        />
      )}
    </>
  );
}
