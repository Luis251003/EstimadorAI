import { useEffect, useId, useRef } from "react";
import Button from "@/components/Button/Button";
import Drawer from "@/components/Drawer/Drawer";
import ConfirmarCierrePanel from "@/components/Drawer/ConfirmarCierrePanel";
import Etiqueta from "@/components/Etiqueta/Etiqueta";
import Icon from "@/components/Icon/Icon";
import DetalleRequerimiento from "@/pages/Requerimientos/components/DetalleRequerimiento";
import FormularioRequerimiento from "@/pages/Requerimientos/components/FormularioRequerimiento";
import { useFormularioRequerimiento } from "@/pages/Requerimientos/hooks/useFormularioRequerimiento";
import "@/pages/Requerimientos/components/PanelRequerimiento.css";
import type {
  BorradorRequerimiento,
  Requerimiento,
} from "@/models/Requerimientos/Requerimiento";

export type EstadoPanelRequerimiento =
  | { modo: "detalle" | "editar"; requerimiento: Requerimiento }
  | { modo: "agregar" };

interface PanelRequerimientoProps {
  panel: EstadoPanelRequerimiento;
  codigoNuevo: string;
  requerimientos: readonly Requerimiento[];
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onSave: (datos: BorradorRequerimiento, id?: string) => Promise<void>;
}

export default function PanelRequerimiento({
  panel,
  codigoNuevo,
  requerimientos,
  onClose,
  onEdit,
  onDelete,
  onSave,
}: PanelRequerimientoProps) {
  const formId = useId();
  const requerimiento =
    panel.modo === "agregar" ? undefined : panel.requerimiento;
  const formulario = useFormularioRequerimiento(
    requerimiento,
    requerimientos,
    onSave,
    onClose,
  );
  const errorRegion = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!formulario.error) return;
    const region = errorRegion.current;
    region?.scrollIntoView({ block: "nearest", inline: "nearest" });
    region
      ?.querySelector<HTMLButtonElement>("button")
      ?.focus({ preventScroll: true });
  }, [formulario.error]);
  const detalle = panel.modo === "detalle";
  const titulo =
    detalle && requerimiento ? (
      <>
        {requerimiento.codigo}
        <Etiqueta variante={requerimiento.origen === "IA" ? "ia" : "manual"} />
      </>
    ) : panel.modo === "agregar" ? (
      "Agregar requerimiento"
    ) : (
      "Editar requerimiento"
    );
  const footer = detalle ? (
    <div className="req-panel-footer req-panel-footer--detalle">
      <Button icon="trash" className="button--danger-text" onClick={onDelete}>
        Eliminar
      </Button>
      <Button variant="primary" onClick={onEdit}>
        Editar
      </Button>
    </div>
  ) : (
    <div className="req-panel-footer">
      <Button
        disabled={formulario.guardando}
        onClick={formulario.solicitarCierre}
      >
        Cancelar
      </Button>
      <Button
        variant="primary"
        type="submit"
        form={formId}
        disabled={!formulario.puedeGuardar}
      >
        {formulario.guardando && (
          <Icon name="loader" size={14} className="spin" />
        )}
        {panel.modo === "agregar" ? "Agregar requerimiento" : "Guardar cambios"}
      </Button>
    </div>
  );
  return (
    <>
      <Drawer
        title={titulo}
        {...(detalle && requerimiento
          ? { description: requerimiento.nombre }
          : {})}
        onClose={formulario.solicitarCierre}
        closeDisabled={formulario.guardando}
        footer={footer}
      >
        {detalle && requerimiento ? (
          <DetalleRequerimiento requerimiento={requerimiento} />
        ) : (
          <>
            <FormularioRequerimiento
              id={formId}
              formRef={formulario.formRef}
              codigo={requerimiento?.codigo ?? codigoNuevo}
              datos={formulario.datos}
              iniciales={formulario.iniciales}
              guardando={formulario.guardando}
              nombreDuplicado={formulario.repetido}
              onChange={formulario.cambiar}
              onBlur={formulario.tocar}
              campoConError={formulario.campoConError}
              onSubmit={(event) => {
                event.preventDefault();
                void formulario.guardar();
              }}
            />
            {formulario.error && (
              <div ref={errorRegion} className="req-panel-error" role="alert">
                <p>
                  <Icon name="alert-circle" size={15} />
                  {formulario.error}
                </p>
                <Button
                  disabled={formulario.guardando}
                  onClick={() => void formulario.guardar()}
                >
                  Reintentar
                </Button>
              </div>
            )}
          </>
        )}
      </Drawer>
      {formulario.confirmarSalida && (
        <ConfirmarCierrePanel
          onKeep={formulario.seguirEditando}
          onDiscard={formulario.descartar}
        />
      )}
    </>
  );
}
