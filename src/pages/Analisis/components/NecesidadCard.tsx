import { useRef, useState } from "react";
import Icon from "@/components/Icon/Icon";
import Etiqueta from "@/components/Etiqueta/Etiqueta";
import FormField from "@/components/FormField/FormField";
import ListEditor from "@/components/ListEditor/ListEditor";
import TagInput from "@/components/TagInput/TagInput";
import type { NecesidadFuncional } from "@/models/Analisis/DatosAnalisisResponseDTO";
import type { AnalisisSectionProps } from "@/pages/Analisis/components/sectionTypes";
interface NecesidadCardProps {
  necesidad: NecesidadFuncional;
  numero: number;
  expanded: boolean;
  completa: boolean;
  campoValidado: AnalisisSectionProps["campoValidado"];
  onFieldBlur: AnalisisSectionProps["onFieldBlur"];
  extraidos: string[];
  onToggle: () => void;
  onChange: (necesidad: NecesidadFuncional, confirmar?: string) => void;
  onDuplicate: () => void;
  onDelete: () => void;
}
export default function NecesidadCard({
  necesidad,
  numero,
  expanded,
  completa,
  campoValidado,
  onFieldBlur,
  extraidos,
  onToggle,
  onChange,
  onDuplicate,
  onDelete,
}: NecesidadCardProps) {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const ruta = (field: keyof NecesidadFuncional) =>
    "necesidades." + necesidad.id + "." + field;
  const extracted = (field: keyof NecesidadFuncional) =>
    extraidos.includes(ruta(field));
  const update = <K extends keyof NecesidadFuncional>(
    field: K,
    value: NecesidadFuncional[K],
    confirmar = false,
  ) =>
    onChange(
      { ...necesidad, [field]: value },
      confirmar ? ruta(field) : undefined,
    );
  const panelId = "necesidad-" + necesidad.id;
  return (
    <article
      className={
        "necesidad-card" + (expanded ? " necesidad-card--expanded" : "")
      }
    >
      <div className="necesidad-card__header">
        <button
          type="button"
          className="necesidad-card__toggle"
          onClick={onToggle}
          aria-expanded={expanded}
          aria-controls={panelId}
        >
          <span className="necesidad-card__number">{numero}</span>
          <span className="necesidad-card__name">
            {necesidad.nombre.trim() || "Nueva necesidad " + numero}
          </span>
          <Etiqueta variante={completa ? "completa" : "faltan-campos"} />
        </button>
        <div
          className="necesidad-menu"
          ref={menu}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget))
              setMenuAbierto(false);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setMenuAbierto(false);
              menu.current?.querySelector("button")?.focus();
            }
          }}
        >
          <button
            type="button"
            className="icon-button"
            aria-label={"Opciones de necesidad " + numero}
            aria-expanded={menuAbierto}
            aria-haspopup="menu"
            onClick={() => setMenuAbierto(!menuAbierto)}
          >
            <Icon name="more" size={17} />
          </button>
          {menuAbierto && (
            <div className="necesidad-menu__items" role="menu">
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuAbierto(false);
                  onDuplicate();
                }}
              >
                <Icon name="copy" size={15} />
                Duplicar
              </button>
              <button
                type="button"
                role="menuitem"
                className="necesidad-menu__delete"
                onClick={() => {
                  setMenuAbierto(false);
                  onDelete();
                }}
              >
                <Icon name="circle-x" size={15} />
                Eliminar
              </button>
            </div>
          )}
        </div>
        <button
          type="button"
          className="icon-button necesidad-card__expand"
          onClick={onToggle}
          aria-expanded={expanded}
          aria-controls={panelId}
          aria-label={
            (expanded ? "Contraer" : "Expandir") + " necesidad " + numero
          }
        >
          <Icon
            name="chevron-down"
            className={
              "necesidad-chevron" + (expanded ? " necesidad-chevron--open" : "")
            }
            size={15}
          />
        </button>
      </div>
      <div className="necesidad-card__body" id={panelId} hidden={!expanded}>
        <FormField
          label="Nombre de la necesidad"
          required
          error={campoValidado(ruta("nombre")) && !necesidad.nombre.trim()}
          extracted={extracted("nombre")}
          onBlur={(event) => onFieldBlur(ruta("nombre"), event)}
        >
          <input
            aria-label={"Nombre de la necesidad " + numero}
            aria-required="true"
            value={necesidad.nombre}
            onChange={(event) => update("nombre", event.target.value)}
            placeholder="Ej.: Registrar y consultar pagos de clientes"
            maxLength={200}
          />
        </FormField>
        <FormField
          label="Detalle"
          required
          error={campoValidado(ruta("detalle")) && !necesidad.detalle.trim()}
          extracted={extracted("detalle")}
          onBlur={(event) => onFieldBlur(ruta("detalle"), event)}
        >
          <textarea
            aria-label={"Detalle de la necesidad " + numero}
            aria-required="true"
            value={necesidad.detalle}
            onChange={(event) => update("detalle", event.target.value)}
            rows={3}
            placeholder="Ej.: El analista registra un pago, adjunta el comprobante y consulta su estado; el supervisor revisa y aprueba la operación."
          />
        </FormField>
        <FormField
          label="Entregables"
          required
          error={
            campoValidado(ruta("entregables")) &&
            !necesidad.entregables.some((value) => value.trim())
          }
          extracted={extracted("entregables")}
          onBlur={(event) => onFieldBlur(ruta("entregables"), event)}
        >
          <ListEditor
            label={"entregable de necesidad " + numero}
            values={necesidad.entregables}
            onChange={(value) => update("entregables", value, true)}
            placeholder="Agregar entregable (mínimo 1)..."
          />
        </FormField>
        <FormField
          label="Aplicaciones involucradas"
          optional
          extracted={extracted("aplicaciones")}
          onBlur={(event) => onFieldBlur(ruta("aplicaciones"), event)}
        >
          <TagInput
            label={"aplicaciones de necesidad " + numero}
            values={necesidad.aplicaciones}
            onChange={(value) => update("aplicaciones", value, true)}
            placeholder="Añadir aplicación..."
          />
        </FormField>
        <FormField
          label="Criterios de aceptación"
          recommended
          warning={
            campoValidado(ruta("criterios")) &&
            !necesidad.criterios.some((value) => value.trim())
          }
          extracted={extracted("criterios")}
          onBlur={(event) => onFieldBlur(ruta("criterios"), event)}
        >
          <ListEditor
            label={"criterio de aceptación de necesidad " + numero}
            values={necesidad.criterios}
            onChange={(value) => update("criterios", value, true)}
            placeholder="Agregar criterio de aceptación..."
          />
        </FormField>
      </div>
    </article>
  );
}
