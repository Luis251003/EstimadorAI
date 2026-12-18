import FormField from "@/components/FormField/FormField";
import SectionCard from "@/components/SectionCard/SectionCard";
import TagInput from "@/components/TagInput/TagInput";
import type { AnalisisSectionProps } from "@/pages/Analisis/components/sectionTypes";
const languages = [
  "No especificado",
  "Core Java",
  "RPG",
  ".Net",
  "PowerBuilder",
  "SQL Server",
  "JavaScript",
  "TypeScript",
  "Python",
  "Java",
  "C#",
  "PHP",
  "Go",
  "Ruby",
  "Kotlin",
  "Swift",
  "C++",
  "SQL",
  "Otro",
];
export default function TecnologiasSection({
  datos,
  update,
  extraidos,
  control,
  campoValidado,
  onFieldBlur,
}: AnalisisSectionProps) {
  return (
    <SectionCard number={4} title="Tecnologías" icon="code" {...control}>
      <div className="analisis-fields-grid">
        <FormField
          label="Lenguaje de programación"
          required
          extracted={extraidos.includes("lenguaje")}
          error={campoValidado("lenguaje") && !datos.lenguaje.trim()}
          onBlur={(event) => onFieldBlur("lenguaje", event)}
        >
          <select
            aria-label="Lenguaje de programación"
            aria-required="true"
            value={datos.lenguaje}
            onChange={(event) => update("lenguaje", event.target.value)}
          >
            <option value="">Seleccionar</option>
            {datos.lenguaje && !languages.includes(datos.lenguaje) && (
              <option value={datos.lenguaje}>{datos.lenguaje}</option>
            )}
            {languages.map((language) => (
              <option key={language} value={language}>
                {language}
              </option>
            ))}
          </select>
        </FormField>
        <FormField
          label="Frameworks"
          optional
          extracted={extraidos.includes("frameworks")}
          onBlur={(event) => onFieldBlur("frameworks", event)}
        >
          <TagInput
            label="Frameworks"
            values={datos.frameworks}
            onChange={(value) => update("frameworks", value, true)}
            placeholder="Añadir etiqueta..."
          />
        </FormField>
        <FormField
          label="Base de datos"
          optional
          extracted={extraidos.includes("basesDatos")}
          onBlur={(event) => onFieldBlur("basesDatos", event)}
        >
          <TagInput
            label="Base de datos"
            values={datos.basesDatos}
            onChange={(value) => update("basesDatos", value, true)}
            placeholder="Añadir etiqueta..."
          />
        </FormField>
        <FormField
          label="Herramientas adicionales"
          optional
          extracted={extraidos.includes("herramientas")}
          onBlur={(event) => onFieldBlur("herramientas", event)}
        >
          <TagInput
            label="Herramientas adicionales"
            values={datos.herramientas}
            onChange={(value) => update("herramientas", value, true)}
            placeholder="Docker, Redis, AWS S3..."
          />
        </FormField>
      </div>
    </SectionCard>
  );
}
