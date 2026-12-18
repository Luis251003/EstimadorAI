import { useId, type FocusEventHandler, type ReactNode } from "react";
import Icon from "@/components/Icon/Icon";
import Etiqueta from "@/components/Etiqueta/Etiqueta";
import "@/components/FormField/FormField.css";
interface FormFieldProps {
  label: string;
  children: ReactNode;
  required?: boolean;
  recommended?: boolean;
  optional?: boolean;
  extracted?: boolean;
  etiqueta?: ReactNode;
  error?: boolean;
  errorText?: string;
  warning?: boolean;
  onBlur?: FocusEventHandler<HTMLDivElement>;
  controlId?: string;
  errorId?: string;
}
export default function FormField({
  label,
  children,
  required = false,
  recommended = false,
  optional = false,
  extracted = false,
  etiqueta,
  error = false,
  errorText = "Este campo es obligatorio",
  warning = false,
  onBlur,
  controlId,
  errorId,
}: FormFieldProps) {
  const labelId = useId(),
    helpId = useId();
  const contenidoEtiqueta = (
    <>
      {label}
      {required && (
        <span className="form-field__required" aria-label="obligatorio">
          {" "}
          *
        </span>
      )}
      {!required && recommended ? (
        <Etiqueta variante="recomendado" />
      ) : !required && optional ? (
        <Etiqueta variante="opcional" />
      ) : null}
    </>
  );
  return (
    <div
      className={
        "form-field" +
        (error ? " form-field--error" : "") +
        (warning ? " form-field--warning" : "")
      }
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) onBlur?.(event);
      }}
    >
      <div className="form-field__label" id={labelId}>
        {controlId ? (
          <label className="form-field__label-name" htmlFor={controlId}>
            {contenidoEtiqueta}
          </label>
        ) : (
          <span className="form-field__label-name">{contenidoEtiqueta}</span>
        )}
        {etiqueta ?? (extracted && <Etiqueta variante="extraido" />)}
      </div>
      {controlId ? (
        children
      ) : (
        <div
          role="group"
          aria-labelledby={labelId}
          aria-describedby={error ? helpId : undefined}
          aria-invalid={error || undefined}
        >
          {children}
        </div>
      )}
      {error && (
        <p
          className="form-field__message"
          id={errorId ?? helpId}
          aria-live="polite"
        >
          <Icon name="alert-circle" size={12} />
          {errorText}
        </p>
      )}
    </div>
  );
}
