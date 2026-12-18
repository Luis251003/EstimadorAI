import ArchivoSeleccionado from "@/pages/Analisis/components/ArchivoSeleccionado";
import type { CargaDocumentoControl } from "@/pages/Analisis/hooks/useCargaDocumento";

export default function ErrorExtraccion({
  control,
}: {
  control: CargaDocumentoControl;
}) {
  return (
    <div className="extraction-error">
      <p role="alert">{control.mensajeError}</p>
      {control.archivo && (
        <ArchivoSeleccionado archivo={control.archivo} error />
      )}
    </div>
  );
}
