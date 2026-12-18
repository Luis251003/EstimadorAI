import Icon from "@/components/Icon/Icon";
import type { CargaDocumentoControl } from "@/pages/Analisis/hooks/useCargaDocumento";

const pasos = [
  "Documento cargado",
  "Leyendo contenido",
  "Extrayendo campos",
  "Completando formulario",
];
export default function ProgresoExtraccion({
  control,
}: {
  control: CargaDocumentoControl;
}) {
  return (
    <div className="extraction-progress" role="status">
      <ol className="extraction-progress__steps">
        {pasos.map((label, index) => (
          <li
            key={label}
            className={
              "extraction-step" +
              (index < control.paso
                ? " extraction-step--complete"
                : index === control.paso
                  ? " extraction-step--active"
                  : "")
            }
          >
            <span>
              {index < control.paso ? (
                <Icon name="check" size={14} />
              ) : index === control.paso ? (
                <Icon name="loader" className="spin" size={16} />
              ) : (
                <span className="extraction-step__dot" />
              )}
            </span>
            <strong>{label}</strong>
          </li>
        ))}
      </ol>
      <p className="extraction-progress__hint">
        Este proceso puede tardar hasta un minuto. No cierres esta ventana.
      </p>
    </div>
  );
}
