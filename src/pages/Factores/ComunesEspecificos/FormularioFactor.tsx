import type { FormEventHandler, RefObject } from "react";
import { PORCENTAJE_BASE_MAXIMO } from "@/config/factores";
import FormField from "@/components/FormField/FormField";
import Icon from "@/components/Icon/Icon";
import type { DatosFactor } from "@/models/Factores/Factor";
import {
  NOMBRES_GRUPO_FACTOR,
  porcentajeEquipoValido,
  type FormularioFactor as DatosFormularioFactor,
} from "@/pages/Factores/ComunesEspecificos/utils/factorFormulario";
import CalculoFactor from "@/pages/Factores/ComunesEspecificos/CalculoFactor";
import { formatearHorasFactor } from "@/pages/Factores/Factores/utils/formatosFactores";

interface FormularioFactorProps {
  id: string;
  formRef: RefObject<HTMLFormElement | null>;
  formulario: DatosFormularioFactor;
  datos: DatosFactor;
  base: number;
  modo: "agregar" | "editar";
  guardando: boolean;
  distribucionValida: boolean;
  onChange: <K extends keyof DatosFormularioFactor>(
    campo: K,
    valor: DatosFormularioFactor[K],
  ) => void;
  onBlur: (campo: keyof DatosFactor) => void;
  campoConError: (campo: keyof DatosFactor) => boolean;
  mensajeError: (
    campo: "porcentajeBase" | "porcentajeDesarrollo" | "porcentajeCalidad",
  ) => string;
  onSubmit: FormEventHandler<HTMLFormElement>;
}

export default function FormularioFactor({
  id,
  formRef,
  formulario,
  datos,
  base,
  modo,
  guardando,
  distribucionValida,
  onChange,
  onBlur,
  campoConError,
  mensajeError,
  onSubmit,
}: FormularioFactorProps) {
  const agregar = modo === "agregar";
  const errorDesarrollo =
    campoConError("porcentajeDesarrollo") &&
    !porcentajeEquipoValido(datos.porcentajeDesarrollo);
  const errorCalidad =
    campoConError("porcentajeCalidad") &&
    !porcentajeEquipoValido(datos.porcentajeCalidad);
  return (
    <form
      id={id}
      ref={formRef}
      className="factor-form"
      noValidate
      onSubmit={onSubmit}
    >
      <section className="factor-panel-section">
        <h3>Identificación</h3>
        <FormField
          label="Grupo"
          required={agregar}
          error={campoConError("grupo")}
          onBlur={() => onBlur("grupo")}
        >
          {agregar ? (
            <select
              aria-label="Grupo"
              aria-required="true"
              data-field="grupo"
              value={formulario.grupo}
              disabled={guardando}
              onChange={(event) => {
                const valor = event.currentTarget.value;
                if (valor === "comunes" || valor === "especificos")
                  onChange("grupo", valor);
              }}
            >
              <option value="comunes">Factores Comunes</option>
              <option value="especificos">Factores Específicos</option>
            </select>
          ) : (
            <input
              aria-label="Grupo"
              data-field="grupo"
              value={NOMBRES_GRUPO_FACTOR[formulario.grupo]}
              readOnly
              className="factor-form__grupo"
            />
          )}
        </FormField>
        <FormField
          label={agregar ? "Nombre del factor" : "Nombre"}
          required
          error={campoConError("nombre")}
          onBlur={() => onBlur("nombre")}
        >
          <input
            aria-label={agregar ? "Nombre del factor" : "Nombre"}
            aria-required="true"
            aria-invalid={campoConError("nombre") || undefined}
            data-field="nombre"
            value={formulario.nombre}
            maxLength={200}
            placeholder={
              agregar
                ? "Ej. Migración de datos o Disponibilidad de SME"
                : undefined
            }
            disabled={guardando}
            onChange={(event) => onChange("nombre", event.currentTarget.value)}
          />
        </FormField>
        <FormField label="Descripción">
          <textarea
            aria-label="Descripción"
            data-field="descripcion"
            value={formulario.descripcion}
            placeholder="Describe el alcance e impacto de este factor en el proyecto..."
            rows={3}
            disabled={guardando}
            onChange={(event) =>
              onChange("descripcion", event.currentTarget.value)
            }
          />
        </FormField>
      </section>
      <section className="factor-panel-section">
        <h3>Cálculo sobre base</h3>
        <FormField
          label="Porcentaje sobre base"
          required
          error={campoConError("porcentajeBase")}
          errorText={mensajeError("porcentajeBase")}
          onBlur={() => onBlur("porcentajeBase")}
        >
          <div className="factor-form__porcentaje">
            <input
              type="number"
              inputMode="decimal"
              min={0}
              max={PORCENTAJE_BASE_MAXIMO}
              step="any"
              aria-label="Porcentaje sobre base"
              aria-required="true"
              aria-invalid={campoConError("porcentajeBase") || undefined}
              data-field="porcentajeBase"
              value={formulario.porcentajeBase}
              disabled={guardando}
              onChange={(event) =>
                onChange("porcentajeBase", event.currentTarget.value)
              }
            />
            <span aria-hidden="true">%</span>
          </div>
        </FormField>
        {!agregar && (
          <p className="factor-form__ayuda">
            Se aplica sobre las {formatearHorasFactor(base)} de Esfuerzo base de
            Desarrollo.
          </p>
        )}
      </section>
      <section className="factor-panel-section">
        <h3>Distribución por equipo</h3>
        <div
          className={
            "factor-form__distribucion" +
            (!distribucionValida ? " factor-form__distribucion--invalida" : "")
          }
        >
          <FormField
            label="% Equipo Desarrollo"
            required
            error={errorDesarrollo}
            errorText={mensajeError("porcentajeDesarrollo")}
            onBlur={() => onBlur("porcentajeDesarrollo")}
          >
            <div className="factor-form__porcentaje">
              <input
                type="number"
                inputMode="decimal"
                min={0}
                max={100}
                step="any"
                aria-label="% Equipo Desarrollo"
                aria-required="true"
                aria-invalid={
                  !distribucionValida || errorDesarrollo || undefined
                }
                data-field="porcentajeDesarrollo"
                value={formulario.porcentajeDesarrollo}
                disabled={guardando}
                onChange={(event) =>
                  onChange("porcentajeDesarrollo", event.currentTarget.value)
                }
              />
              <span aria-hidden="true">%</span>
            </div>
          </FormField>
          <FormField
            label="% Equipo Calidad"
            required
            error={errorCalidad}
            errorText={mensajeError("porcentajeCalidad")}
            onBlur={() => onBlur("porcentajeCalidad")}
          >
            <div className="factor-form__porcentaje">
              <input
                type="number"
                inputMode="decimal"
                min={0}
                max={100}
                step="any"
                aria-label="% Equipo Calidad"
                aria-required="true"
                aria-invalid={!distribucionValida || errorCalidad || undefined}
                data-field="porcentajeCalidad"
                value={formulario.porcentajeCalidad}
                disabled={guardando}
                onChange={(event) =>
                  onChange("porcentajeCalidad", event.currentTarget.value)
                }
              />
              <span aria-hidden="true">%</span>
            </div>
          </FormField>
        </div>
        {agregar && (
          <p className="factor-form__ayuda">
            Por defecto se sugiere 50% Desarrollo y 50% Calidad.
          </p>
        )}
        <p
          className={
            "factor-form__suma" +
            (distribucionValida ? " factor-form__suma--valida" : "")
          }
          role="status"
          aria-live="polite"
        >
          {!distribucionValida && <Icon name="alert-circle" size={12} />}
          {/* TODO: confirmar el texto propuesto para una distribución que no suma 100%. */}
          {distribucionValida
            ? "La suma de distribución es 100%."
            : "La suma debe ser 100%."}
        </p>
      </section>
      <section className="factor-panel-section">
        <h3>Comentarios</h3>
        <FormField label="Comentario">
          <textarea
            aria-label="Comentario"
            data-field="comentario"
            value={formulario.comentario}
            placeholder="Notas técnicas, dependencias o supuestos (opcional)..."
            rows={2}
            disabled={guardando}
            onChange={(event) =>
              onChange("comentario", event.currentTarget.value)
            }
          />
        </FormField>
      </section>
      <CalculoFactor datos={datos} base={base} modo={modo} />
    </form>
  );
}
