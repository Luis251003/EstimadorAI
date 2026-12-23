import { useId } from "react";
import Button from "@/components/Button/Button";
import ConfirmarCierrePanel from "@/components/Drawer/ConfirmarCierrePanel";
import Drawer from "@/components/Drawer/Drawer";
import Etiqueta from "@/components/Etiqueta/Etiqueta";
import Icon from "@/components/Icon/Icon";
import type {
  ActividadTesting,
  TestingRequest,
} from "@/models/Factores/Testing/Testing";
import DetalleTesting from "@/pages/Factores/Testing/DetalleTesting";
import EliminarActividadTesting from "@/pages/Factores/Testing/EliminarActividadTesting";
import FormularioTesting from "@/pages/Factores/Testing/FormularioTesting";
import { useFormularioTesting } from "@/pages/Factores/Testing/hooks/useFormularioTesting";
import type { FilaCalculadaTesting } from "@/utils/calculoTesting";
import "@/pages/Factores/Factores/components/PanelFactor.css";

type EstadoPanelTesting =
  | { modo: "agregar" }
  | { modo: "detalle" | "editar"; actividad: ActividadTesting };

interface Props {
  panel: EstadoPanelTesting;
  actividades: readonly ActividadTesting[];
  base: number | null;
  calculo: FilaCalculadaTesting | undefined;
  bloquearEliminar: boolean;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onSave: (request: TestingRequest) => Promise<void>;
}

export default function PanelTesting({
  panel,
  actividades,
  base,
  calculo,
  bloquearEliminar,
  onClose,
  onEdit,
  onDelete,
  onSave,
}: Props) {
  const id = useId();
  const actividad = panel.modo === "agregar" ? undefined : panel.actividad;
  const detalle = panel.modo === "detalle" ? panel.actividad : undefined;
  const form = useFormularioTesting(
    actividad,
    actividades,
    base,
    onSave,
    onClose,
  );
  const titulo = detalle ? (
    <>
      {detalle.nombre}
      {detalle.origen === "IA" && <Etiqueta variante="ia" />}
    </>
  ) : panel.modo === "editar" ? (
    "Editar actividad de testing"
  ) : (
    "Agregar actividad de testing"
  );

  const footer = (
    <div className="factor-panel-footer">
      {detalle ? (
        <>
          <EliminarActividadTesting
            detalle
            nombre={detalle.nombre}
            bloqueado={bloquearEliminar}
            onClick={onDelete}
          />
          <Button variant="primary" onClick={onEdit}>
            Editar
          </Button>
        </>
      ) : (
        <>
          <Button disabled={form.guardando} onClick={form.solicitarCierre}>
            Cancelar
          </Button>
          <Button
            variant="primary"
            type="submit"
            form={id}
            disabled={!form.puedeGuardar}
          >
            {form.guardando && (
              <Icon name="loader" className="spin" size={14} />
            )}
            {panel.modo === "editar" ? "Guardar cambios" : "Agregar actividad"}
          </Button>
        </>
      )}
    </div>
  );

  return (
    <>
      <Drawer
        title={titulo}
        {...(detalle
          ? { description: "Categoría: Testing · 100% Calidad" }
          : {})}
        onClose={detalle ? onClose : form.solicitarCierre}
        closeDisabled={form.guardando}
        className="factor-drawer testing-drawer"
        footer={footer}
      >
        {detalle ? (
          <DetalleTesting
            actividad={detalle}
            {...(calculo ? { calculo } : {})}
          />
        ) : (
          <>
            <FormularioTesting
              id={id}
              form={form}
              editar={panel.modo === "editar"}
            />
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
