import FormField from "@/components/FormField/FormField";
import ListEditor from "@/components/ListEditor/ListEditor";
import SectionCard from "@/components/SectionCard/SectionCard";
import type { AnalisisSectionProps } from "@/pages/Analisis/components/sectionTypes";
export default function AlcanceSection({
  datos,
  update,
  extraidos,
  control,
  campoValidado,
  onFieldBlur,
}: AnalisisSectionProps) {
  return (
    <SectionCard number={2} title="Alcance" icon="target" {...control}>
      <FormField
        label="Alcance"
        required
        extracted={extraidos.includes("alcance")}
        error={campoValidado("alcance") && !datos.alcance.trim()}
        onBlur={(event) => onFieldBlur("alcance", event)}
      >
        <textarea
          aria-label="Alcance"
          aria-required="true"
          value={datos.alcance}
          onChange={(event) => update("alcance", event.target.value)}
          placeholder="Define los límites funcionales y técnicos incluidos en esta fase..."
          rows={3}
        />
      </FormField>
      <FormField
        label="Restricciones"
        optional
        extracted={extraidos.includes("restricciones")}
        onBlur={(event) => onFieldBlur("restricciones", event)}
      >
        <ListEditor
          label="restricción"
          values={datos.restricciones}
          onChange={(value) => update("restricciones", value, true)}
          placeholder="Agregar restricción técnica o normativa..."
        />
      </FormField>
      <FormField
        label="Entregables principales"
        required
        extracted={extraidos.includes("entregables")}
        error={
          campoValidado("entregables") &&
          !datos.entregables.some((value) => value.trim())
        }
        onBlur={(event) => onFieldBlur("entregables", event)}
      >
        <ListEditor
          label="entregable principal"
          values={datos.entregables}
          onChange={(value) => update("entregables", value, true)}
          placeholder="Escribe un entregable y presiona Agregar..."
        />
      </FormField>
      <FormField
        label="Exclusiones"
        optional
        extracted={extraidos.includes("exclusiones")}
        onBlur={(event) => onFieldBlur("exclusiones", event)}
      >
        <ListEditor
          label="exclusión"
          values={datos.exclusiones}
          onChange={(value) => update("exclusiones", value, true)}
          placeholder="Agregar elementos fuera de alcance..."
        />
      </FormField>
    </SectionCard>
  );
}
