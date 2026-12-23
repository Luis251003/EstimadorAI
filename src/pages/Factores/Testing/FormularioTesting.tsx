import { useId } from "react";
import FormField from "@/components/FormField/FormField";
import {
  MAX_NOMBRE_TESTING,
  MAX_PORCENTAJE_TESTING,
  METODOS_TESTING,
} from "@/config/testing";
import type { useFormularioTesting } from "@/pages/Factores/Testing/hooks/useFormularioTesting";
import CalculoResumenFactor from "@/pages/Factores/Factores/components/CalculoResumenFactor";
import { formatearHorasFactor } from "@/pages/Factores/Factores/utils/formatosFactores";
import { esMetodoTesting } from "@/utils/calculoTesting";

export default function FormularioTesting({
  id,
  form,
  editar,
}: {
  id: string;
  form: ReturnType<typeof useFormularioTesting>;
  editar: boolean;
}) {
  const { datos, calculo, campoConError, referencia, admiteUat1, guardando } =
    form;
  const ayudaParametroId = useId();
  const ayudaMetodoId = useId();
  const fijo = datos.metodo === "fijo";
  const uat1 = datos.metodo === "uat1";
  const nombre = editar ? "Actividad / Factor" : "Nombre de la actividad";
  const parametro = fijo ? "Cantidad de horas fijas" : "Porcentaje aplicado";
  const base = formatearHorasFactor(calculo?.base ?? null);
  // TODO: confirmar la ayuda y la etiqueta de referencia para Base de Desarrollo.
  const ayudaParametro = fijo
    ? "Las horas ingresadas se sumarán directamente al total de Calidad / Testing."
    : uat1
      ? `Se aplica sobre las ${base} calculadas en ${referencia?.nombre ?? "—"} (UAT 1).`
      : `Se aplica sobre las ${base} de Esfuerzo base de Desarrollo.`;
  const referenciaCalculo = uat1
    ? "Base de referencia (UAT 1)"
    : "Base de referencia (Desarrollo)";

  return (
    <form
      id={id}
      ref={form.formRef}
      className="factor-form"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void form.guardar();
      }}
    >
      <section className="factor-panel-section">
        <h3>Identificación</h3>
        <FormField
          label={nombre}
          required
          error={campoConError("nombre")}
          onBlur={() => form.tocar("nombre")}
        >
          <input
            name="nombre"
            aria-label={nombre}
            aria-invalid={campoConError("nombre") || undefined}
            required
            maxLength={MAX_NOMBRE_TESTING}
            value={datos.nombre}
            disabled={guardando}
            placeholder={
              editar ? undefined : "Ej. Pruebas de estrés o Ciclo UAT 3"
            }
            onChange={(event) =>
              form.cambiar("nombre", event.currentTarget.value)
            }
          />
        </FormField>
        <FormField
          label="Tipo de cálculo"
          required
          error={campoConError("metodo")}
          onBlur={() => form.tocar("metodo")}
        >
          <select
            name="metodo"
            aria-label="Tipo de cálculo"
            aria-invalid={campoConError("metodo") || undefined}
            aria-describedby={!referencia ? ayudaMetodoId : undefined}
            required
            disabled={guardando}
            value={datos.metodo}
            onChange={(event) => {
              const metodo = event.currentTarget.value;
              if (esMetodoTesting(metodo)) form.cambiarMetodo(metodo);
            }}
          >
            {Object.entries(METODOS_TESTING).map(([metodo, texto]) => (
              <option
                key={metodo}
                value={metodo}
                disabled={metodo === "uat1" && !admiteUat1}
              >
                {texto}
              </option>
            ))}
          </select>
        </FormField>
        {/* TODO: confirmar la ayuda cuando no existe una actividad UAT 1. */}
        {!referencia && (
          <p id={ayudaMetodoId} className="factor-form__ayuda">
            Se necesita una actividad UAT 1 para usar ese porcentaje.
          </p>
        )}
      </section>
      <section className="factor-panel-section">
        <h3>Parámetro de cálculo</h3>
        <FormField
          label={parametro}
          required
          error={campoConError("parametro")}
          onBlur={() => form.tocar("parametro")}
        >
          <div className="factor-form__porcentaje">
            <input
              name="parametro"
              type="number"
              inputMode="decimal"
              min={0}
              max={fijo ? undefined : MAX_PORCENTAJE_TESTING}
              step="any"
              required
              disabled={guardando}
              aria-label={parametro}
              aria-describedby={ayudaParametroId}
              aria-invalid={campoConError("parametro") || undefined}
              value={datos.parametro}
              onChange={(event) =>
                form.cambiar("parametro", event.currentTarget.value)
              }
            />
            <span aria-hidden="true">{fijo ? "h" : "%"}</span>
          </div>
        </FormField>
        <p id={ayudaParametroId} className="factor-form__ayuda">
          {ayudaParametro}
        </p>
      </section>
      <section className="factor-panel-section">
        <h3>Comentarios</h3>
        <textarea
          aria-label="Comentario"
          rows={3}
          value={datos.comentario}
          disabled={guardando}
          placeholder={
            editar
              ? undefined
              : "Alcance de las pruebas, ambientes requeridos o supuestos (opcional)..."
          }
          onChange={(event) =>
            form.cambiar("comentario", event.currentTarget.value)
          }
        />
      </section>
      <section className="factor-panel-section">
        <h3>Cálculo en vivo</h3>
        <CalculoResumenFactor
          datos={fijo ? [] : [[referenciaCalculo, base]]}
          total={fijo ? "Horas agregadas a Testing" : "Valor Total Testing"}
          horas={formatearHorasFactor(calculo?.horas ?? null)}
        />
      </section>
    </form>
  );
}
