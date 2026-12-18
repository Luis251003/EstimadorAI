import Icon from "@/components/Icon/Icon";
import Button from "@/components/Button/Button";
import { formatearDecimal } from "@/utils/formatosEstimacion";

interface ArchivoSeleccionadoProps {
  archivo: File;
  error?: boolean;
  mostrarProgreso?: boolean;
  onRemove?: () => void;
}
export default function ArchivoSeleccionado({
  archivo,
  error = false,
  mostrarProgreso = false,
  onRemove,
}: ArchivoSeleccionadoProps) {
  const size =
    archivo.size < 1024 * 1024
      ? Math.max(1, Math.ceil(archivo.size / 1024)) + " KB"
      : formatearDecimal(archivo.size / (1024 * 1024), " MB");
  return (
    <div className={"document-file" + (error ? " document-file--error" : "")}>
      <div className="document-file__row">
        <span className="document-file__icon">
          <Icon name={error ? "alert" : "file"} size={19} />
        </span>
        <div className="document-file__info">
          <strong>{archivo.name}</strong>
          <span>
            {size}
            {error && " · Error de lectura"}
          </span>
        </div>
        {mostrarProgreso && !error && <span aria-hidden="true">100%</span>}
        {onRemove && (
          <Button variant="ghost" icon="trash" onClick={onRemove}>
            Quitar
          </Button>
        )}
      </div>
      {mostrarProgreso && !error && (
        <progress aria-label="Documento cargado" value={100} max={100} />
      )}
    </div>
  );
}
