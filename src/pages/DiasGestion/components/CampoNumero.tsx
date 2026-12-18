import { MAX_HORAS_JORNADA } from "@/config/gestion";
import { useId, useState } from "react";
import FormField from "@/components/FormField/FormField";

interface Props {
  nombre: string;
  valor: number | null;
  error: string | undefined;
  onChange: (valor: number | null) => void;
  tipo: "capacidad" | "jornada" | "dias" | "porcentaje";
}

export default function CampoNumero({
  nombre,
  valor,
  error,
  onChange,
  tipo,
}: Props) {
  const id = useId();
  const [tocado, setTocado] = useState(false);
  const [editando, setEditando] = useState(false);
  const mensaje = tocado ? error : undefined;
  const porcentaje = tipo === "porcentaje";
  const mostrado =
    tipo === "capacidad" && valor !== null && !error && !editando
      ? valor.toFixed(1)
      : (valor ?? "");
  return (
    <FormField
      label={nombre}
      controlId={id}
      error={Boolean(mensaje)}
      errorId={id + "-error"}
      errorText={mensaje ?? ""}
    >
      <div
        className={porcentaje ? "dg-campo dg-campo--porcentaje" : "dg-campo"}
      >
        <input
          id={id}
          type="number"
          inputMode={tipo === "dias" ? "numeric" : "decimal"}
          value={mostrado}
          aria-invalid={Boolean(mensaje)}
          aria-describedby={mensaje ? id + "-error" : undefined}
          step={tipo === "capacidad" ? 0.1 : tipo === "dias" ? 1 : "any"}
          min={0}
          max={
            porcentaje
              ? 100
              : tipo === "jornada"
                ? MAX_HORAS_JORNADA
                : undefined
          }
          onFocus={() => setEditando(true)}
          onBlur={() => {
            setEditando(false);
            setTocado(true);
          }}
          onChange={(event) => {
            setTocado(true);
            const numero = event.currentTarget.valueAsNumber;
            onChange(Number.isFinite(numero) ? numero : null);
          }}
        />
        {porcentaje && <span aria-hidden="true">%</span>}
      </div>
    </FormField>
  );
}
