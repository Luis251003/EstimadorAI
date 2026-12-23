import { useId } from "react";
import Button from "@/components/Button/Button";
import ConfirmarCierrePanel from "@/components/Drawer/ConfirmarCierrePanel";
import Drawer from "@/components/Drawer/Drawer";
import Etiqueta from "@/components/Etiqueta/Etiqueta";
import Icon from "@/components/Icon/Icon";
import type { RiesgosRequest, RiskFactor } from "@/models/Factores/Riesgos/Riesgos";
import DetalleRiesgo from "@/pages/Factores/Riesgos/DetalleRiesgo";
import FormularioRiesgo from "@/pages/Factores/Riesgos/FormularioRiesgo";
import { useFormularioRiesgo } from "@/pages/Factores/Riesgos/hooks/useFormularioRiesgo";
import "@/pages/Factores/Factores/components/PanelFactor.css";

interface Props {
  modo: "agregar" | "detalle" | "editar";
  riesgo?: RiskFactor | undefined;
  onClose: () => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onSave: (request: RiesgosRequest) => Promise<void>;
}

export default function PanelRiesgo({
  modo,
  riesgo,
  onClose,
  onEdit,
  onDelete,
  onSave,
}: Props) {
  const formId = useId();
  const form = useFormularioRiesgo(riesgo, onSave, onClose);
  const detalle = modo === "detalle" ? riesgo : undefined;
  const editando = modo === "editar";
  const titulo = detalle ? (
    <>
      {detalle.nombre}
      {detalle.esIA && <Etiqueta variante="ia" />}
    </>
  ) : editando ? (
    "Editar riesgo"
  ) : (
    "Agregar riesgo"
  );
  const footer = detalle ? (
    <div className="factor-panel-footer factor-panel-footer--detalle">
      <Button
        className="riesgos-drawer__eliminar"
        onClick={() => onDelete(detalle.id)}
      >
        <Icon name="trash" size={14} />
        Eliminar
      </Button>
      <Button variant="primary" onClick={() => onEdit(detalle.id)}>
        Editar
      </Button>
    </div>
  ) : (
    <div className="factor-panel-footer">
      <Button disabled={form.guardando} onClick={form.solicitarCierre}>
        Cancelar
      </Button>
      <Button
        variant="primary"
        form={formId}
        type="submit"
        disabled={!form.puedeGuardar}
      >
        {form.guardando && <Icon name="loader" className="spin" size={14} />}
        {editando ? "Guardar cambios" : "Agregar riesgo"}
      </Button>
    </div>
  );

  return (
    <>
      <Drawer
        title={titulo}
        {...(detalle ? { description: "Categoría: Factores de Riesgos" } : {})}
        onClose={detalle ? onClose : form.solicitarCierre}
        closeDisabled={form.guardando}
        className="factor-drawer riesgos-drawer"
        footer={footer}
      >
        {detalle ? (
          <DetalleRiesgo riesgo={detalle} />
        ) : (
          <>
            <FormularioRiesgo id={formId} editando={editando} form={form} />
            {form.error && (
              <div className="factor-panel-error" role="alert">
                <p>
                  <Icon name="alert-circle" size={15} />
                  {form.error}
                </p>
                <Button
                  disabled={!form.puedeGuardar}
                  onClick={() => void form.guardar()}
                >
                  Reintentar
                </Button>
              </div>
            )}
          </>
        )}
      </Drawer>
      {form.confirmarSalida && (
        <ConfirmarCierrePanel
          onKeep={form.seguirEditando}
          onDiscard={onClose}
        />
      )}
    </>
  );
}
