import FormField from "@/components/FormField/FormField";
import ListEditor from "@/components/ListEditor/ListEditor";
import SectionCard from "@/components/SectionCard/SectionCard";
import type { AnalisisSectionProps } from "@/pages/Analisis/components/sectionTypes";
export default function ConsideracionesSection({
  datos,
  update,
  extraidos,
  control,
  onFieldBlur,
}: AnalisisSectionProps) {
  return (
    <SectionCard
      number={5}
      title="Consideraciones adicionales"
      icon="settings"
      optional
      {...control}
    >
      <FormField
        label="Integraciones"
        optional
        extracted={extraidos.includes("integraciones")}
        onBlur={(event) => onFieldBlur("integraciones", event)}
      >
        <ListEditor
          label="integración"
          values={datos.integraciones}
          onChange={(value) => update("integraciones", value, true)}
          placeholder="Agregar API o servicio externo..."
        />
      </FormField>
      <FormField
        label="Riesgos"
        optional
        extracted={extraidos.includes("riesgos")}
        onBlur={(event) => onFieldBlur("riesgos", event)}
      >
        <ListEditor
          label="riesgo"
          values={datos.riesgos}
          onChange={(value) => update("riesgos", value, true)}
          placeholder="Agregar riesgo identificado..."
        />
      </FormField>
      <FormField
        label="Requerimientos no funcionales"
        optional
        extracted={extraidos.includes("requisitosNoFuncionales")}
        onBlur={(event) => onFieldBlur("requisitosNoFuncionales", event)}
      >
        <ListEditor
          label="requerimiento no funcional"
          values={datos.requisitosNoFuncionales}
          onChange={(value) => update("requisitosNoFuncionales", value, true)}
          placeholder="Agregar requerimiento no funcional..."
        />
      </FormField>
      <FormField
        label="Observaciones"
        optional
        extracted={extraidos.includes("observaciones")}
        onBlur={(event) => onFieldBlur("observaciones", event)}
      >
        <textarea
          aria-label="Observaciones"
          value={datos.observaciones}
          onChange={(event) => update("observaciones", event.target.value)}
          rows={3}
          placeholder="Notas adicionales para el equipo o el agente de estimación..."
        />
      </FormField>
    </SectionCard>
  );
}
