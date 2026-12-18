import FormField from "@/components/FormField/FormField";
import "@/components/FormField/CampoHoras.css";

export default function CampoHoras({
  etiqueta,
  valor,
  onChange,
  onBlur,
  error,
  disabled,
}: {
  etiqueta: string;
  valor: string;
  onChange: (valor: string) => void;
  onBlur: () => void;
  error?: string | undefined;
  disabled?: boolean;
}) {
  return (
    <FormField label={etiqueta} error={Boolean(error)} errorText={error ?? ""}>
      <input
        className="campo-horas"
        type="text"
        inputMode="decimal"
        aria-label={etiqueta}
        aria-invalid={error ? true : undefined}
        value={valor}
        disabled={disabled}
        onBlur={onBlur}
        onChange={(event) => onChange(event.currentTarget.value)}
      />
    </FormField>
  );
}
