import CampoHoras from "@/components/FormField/CampoHoras";
import FormField from "@/components/FormField/FormField";
import { DISCIPLINAS_RIESGO } from "@/config/riesgos";
import CalculoResumenFactor from "@/pages/Factores/Factores/components/CalculoResumenFactor";
import type { useFormularioRiesgo } from "@/pages/Factores/Riesgos/hooks/useFormularioRiesgo";
import { formatearDecimal } from "@/utils/formatosEstimacion";

export default function FormularioRiesgo({
  id,
  editando,
  form,
}: {
  id: string;
  editando: boolean;
  form: ReturnType<typeof useFormularioRiesgo>;
}) {
  const etiquetaNombre = editando
    ? "Factor de riesgo"
    : "Nombre del factor de riesgo";
  const errorNombre = form.errorCampo("nombre");
  return (
    <form
      id={id}
      className="factor-form"
      onSubmit={(event) => {
        event.preventDefault();
        void form.guardar();
      }}
    >
      <section className="factor-panel-section">
        <h3>{editando ? "Identificación" : "Identificación del riesgo"}</h3>
        <FormField label={etiquetaNombre} required error={Boolean(errorNombre)}>
          <input
            aria-label={etiquetaNombre}
            required
            value={form.nombre}
            disabled={form.guardando}
            aria-invalid={errorNombre ? true : undefined}
            onBlur={() => form.tocar("nombre")}
            placeholder={
              editando
                ? undefined
                : "Ej. Retraso en certificación de seguridad bancaria"
            }
            onChange={(event) => form.setNombre(event.currentTarget.value)}
          />
        </FormField>
      </section>
      <section className="factor-panel-section">
        <h3>Distribución de horas por disciplina</h3>
        <div className="factor-form__distribucion">
          {DISCIPLINAS_RIESGO.map(({ id: disciplina, nombre }) => (
            <CampoHoras
              key={disciplina}
              etiqueta={nombre + " (h)"}
              valor={form.horas[disciplina]}
              disabled={form.guardando}
              error={form.errorCampo(disciplina)}
              onBlur={() => form.tocar(disciplina)}
              onChange={(valor) => form.cambiarHora(disciplina, valor)}
            />
          ))}
        </div>
        <p className="factor-form__ayuda">
          Ingresa las horas de contingencia requeridas por cada equipo.
        </p>
      </section>
      <section className="factor-panel-section">
        <h3>Comentarios</h3>
        <textarea
          aria-label="Comentarios"
          rows={4}
          value={form.comentarios}
          disabled={form.guardando}
          placeholder={
            editando
              ? undefined
              : "Describe el impacto, probabilidad o plan de mitigación asociado..."
          }
          onChange={(event) => form.setComentarios(event.currentTarget.value)}
        />
      </section>
      <section className="factor-panel-section">
        <h3>Cálculo en vivo</h3>
        <CalculoResumenFactor
          total="Total Horas Riesgo"
          horas={formatearDecimal(form.total, " h")}
        />
      </section>
    </form>
  );
}
