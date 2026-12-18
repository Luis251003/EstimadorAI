import FormField from "@/components/FormField/FormField";
import SectionCard from "@/components/SectionCard/SectionCard";
import type { AnalisisSectionProps } from "@/pages/Analisis/components/sectionTypes";
export default function InformacionGeneral({
  datos,
  update,
  extraidos,
  control,
  campoValidado,
  onFieldBlur,
}: AnalisisSectionProps) {
  return (
    <SectionCard
      number={1}
      title="Información general"
      icon="document"
      {...control}
    >
      <div className="analisis-name-field">
        <FormField
          label="Nombre del proyecto"
          required
          extracted={extraidos.includes("nombre")}
          error={campoValidado("nombre") && !datos.nombre.trim()}
          onBlur={(event) => onFieldBlur("nombre", event)}
        >
          <input
            aria-label="Nombre del proyecto"
            aria-required="true"
            value={datos.nombre}
            onChange={(event) => update("nombre", event.target.value)}
            placeholder="Ej.: Portal de atención y seguimiento de clientes"
            maxLength={200}
          />
        </FormField>
      </div>
      <FormField
        label="Descripción"
        required
        extracted={extraidos.includes("descripcion")}
        error={campoValidado("descripcion") && !datos.descripcion.trim()}
        onBlur={(event) => onFieldBlur("descripcion", event)}
      >
        <textarea
          className="analisis-description"
          aria-label="Descripción"
          aria-required="true"
          value={datos.descripcion}
          onChange={(event) => update("descripcion", event.target.value)}
          placeholder="Ej.: Crear un portal web para que los clientes registren solicitudes, consulten su estado y reciban notificaciones. Lo utilizarán clientes y agentes de atención."
          rows={3}
        />
      </FormField>
      <FormField
        label="Objetivo"
        required
        extracted={extraidos.includes("objetivo")}
        error={campoValidado("objetivo") && !datos.objetivo.trim()}
        onBlur={(event) => onFieldBlur("objetivo", event)}
      >
        <textarea
          aria-label="Objetivo"
          aria-required="true"
          value={datos.objetivo}
          onChange={(event) => update("objetivo", event.target.value)}
          placeholder="Ej.: Reducir el tiempo de respuesta y centralizar el seguimiento de las solicitudes."
          rows={2}
        />
      </FormField>
      <FormField
        label="Problema o necesidad"
        required
        extracted={extraidos.includes("problema")}
        error={campoValidado("problema") && !datos.problema.trim()}
        onBlur={(event) => onFieldBlur("problema", event)}
      >
        <textarea
          aria-label="Problema o necesidad"
          aria-required="true"
          value={datos.problema}
          onChange={(event) => update("problema", event.target.value)}
          placeholder="Ej.: Las solicitudes llegan por correo y no existe una vista centralizada de su avance."
          rows={2}
        />
      </FormField>
    </SectionCard>
  );
}
