import { useEffect, useId, useRef } from "react";
import Button from "@/components/Button/Button";
import Drawer from "@/components/Drawer/Drawer";
import Etiqueta from "@/components/Etiqueta/Etiqueta";
import Icon from "@/components/Icon/Icon";
import ConfirmarCierrePanel from "@/components/Drawer/ConfirmarCierrePanel";
import type {
  DatosFactor,
  Factor,
  GrupoFactor,
} from "@/models/Factores/Factor";
import DetalleFactor from "@/pages/Factores/ComunesEspecificos/DetalleFactor";
import FormularioFactor from "@/pages/Factores/ComunesEspecificos/FormularioFactor";
import { useFormularioFactor } from "@/pages/Factores/ComunesEspecificos/hooks/useFormularioFactor";
import { NOMBRES_GRUPO_FACTOR } from "@/pages/Factores/ComunesEspecificos/utils/factorFormulario";
import "@/pages/Factores/Factores/components/PanelFactor.css";

export type EstadoPanelFactor =
  | { modo: "agregar"; grupo: GrupoFactor }
  | { modo: "detalle" | "editar"; factor: Factor };
interface PanelFactorProps {
  panel: EstadoPanelFactor;
  base: number;
  factores: Factor[];
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onSave: (datos: DatosFactor, id?: string) => Promise<void>;
}

export default function PanelFactor({
  panel,
  base,
  onClose,
  onEdit,
  onDelete,
  onSave,
}: PanelFactorProps) {
  const formId = useId();
  const factor = panel.modo === "agregar" ? undefined : panel.factor;
  const grupo = panel.modo === "agregar" ? panel.grupo : panel.factor.grupo;
  const formulario = useFormularioFactor(grupo, factor, onSave, onClose);
  const errorRegion = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!formulario.error) return;
    errorRegion.current?.scrollIntoView({
      block: "nearest",
      inline: "nearest",
    });
    errorRegion.current
      ?.querySelector<HTMLButtonElement>("button")
      ?.focus({ preventScroll: true });
  }, [formulario.error]);
  const detalle = panel.modo === "detalle";
  const titulo =
    detalle && factor ? (
      <>
        {factor.nombre}
        {factor.origen === "IA" && <Etiqueta variante="ia" />}
      </>
    ) : panel.modo === "agregar" ? (
      "Agregar factor"
    ) : (
      "Editar factor"
    );
  const footer = detalle ? (
    <div className="factor-panel-footer factor-panel-footer--detalle">
      <Button icon="trash" className="button--danger-text" onClick={onDelete}>
        Eliminar
      </Button>
      <Button variant="primary" onClick={onEdit}>
        Editar
      </Button>
    </div>
  ) : (
    <div className="factor-panel-footer">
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
          <Icon name="loader" className="spin" size={14} />
        )}
        {panel.modo === "agregar" ? "Agregar factor" : "Guardar cambios"}
      </Button>
    </div>
  );
  return (
    <>
      <Drawer
        title={titulo}
        {...(detalle ? { description: NOMBRES_GRUPO_FACTOR[grupo] } : {})}
        onClose={formulario.solicitarCierre}
        closeDisabled={formulario.guardando}
        className="factor-drawer"
        footer={footer}
      >
        {detalle && factor ? (
          <DetalleFactor factor={factor} base={base} />
        ) : (
          <>
            <FormularioFactor
              id={formId}
              formRef={formulario.formRef}
              formulario={formulario.formulario}
              datos={formulario.datos}
              base={base}
              modo={panel.modo === "agregar" ? "agregar" : "editar"}
              guardando={formulario.guardando}
              distribucionValida={formulario.distribucionValida}
              onChange={formulario.cambiar}
              onBlur={formulario.tocar}
              campoConError={formulario.campoConError}
              mensajeError={formulario.mensajeError}
              onSubmit={(event) => {
                event.preventDefault();
                void formulario.guardar();
              }}
            />
            {formulario.error && (
              <div
                ref={errorRegion}
                className="factor-panel-error"
                role="alert"
              >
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
