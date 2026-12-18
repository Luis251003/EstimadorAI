import { useState } from "react";
import FormField from "@/components/FormField/FormField";
import { MAX_NOMBRE_ESTATICO } from "@/config/estaticos";
import { nombreEstaticoValido } from "@/utils/factoresDirectosSchema";
import { leerHorasDirectas } from "@/utils/horasDirectas";

interface Campo {
  etiqueta: string;
  valor: string;
  onChange: (valor: string) => void;
}

export function NombreDirecto({
  etiqueta,
  valor,
  onChange,
  placeholder,
  invalido,
  error,
}: Campo & {
  placeholder?: string;
  invalido?: boolean;
  error?: string;
}) {
  const [tocado, tocar] = useState(false);
  const mostrar = tocado && (invalido || !nombreEstaticoValido(valor));
  return (
    <FormField
      label={etiqueta}
      required
      error={Boolean(mostrar)}
      errorText={error || "Este campo es obligatorio"}
    >
      <input
        aria-label={etiqueta}
        required
        maxLength={MAX_NOMBRE_ESTATICO}
        placeholder={placeholder}
        value={valor}
        aria-invalid={mostrar || undefined}
        onBlur={() => tocar(true)}
        onChange={(e) => onChange(e.currentTarget.value)}
      />
    </FormField>
  );
}

export function HorasDirectas({
  etiqueta,
  valor,
  onChange,
  requerido = false,
}: Campo & { requerido?: boolean }) {
  const [tocado, tocar] = useState(false);
  const error = tocado && leerHorasDirectas(valor, requerido) === null;
  return (
    <FormField
      label={etiqueta}
      required={requerido}
      error={error}
      errorText={
        valor.trim()
          ? "Ingresa horas no negativas con un decimal como máximo."
          : "Este campo es obligatorio"
      }
    >
      <div className="factor-form__porcentaje">
        <input
          type="text"
          inputMode="decimal"
          aria-label={etiqueta}
          required={requerido}
          value={valor}
          aria-invalid={error || undefined}
          onChange={(e) => onChange(e.currentTarget.value)}
          onBlur={() => {
            tocar(true);
            const horas = leerHorasDirectas(valor, requerido);
            if (horas !== null) onChange(horas.toFixed(1));
          }}
        />
        <span aria-hidden="true">h</span>
      </div>
    </FormField>
  );
}

export function ComentarioDirecto({
  valor,
  onChange,
  placeholder,
}: Omit<Campo, "etiqueta"> & { placeholder: string }) {
  return (
    <section className="factor-panel-section">
      <h3>Comentarios</h3>
      <textarea
        aria-label="Comentario"
        rows={3}
        value={valor}
        placeholder={placeholder}
        onChange={(e) => onChange(e.currentTarget.value)}
      />
    </section>
  );
}
