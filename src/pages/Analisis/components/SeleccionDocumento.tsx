import Icon from "@/components/Icon/Icon";
import ArchivoSeleccionado from "@/pages/Analisis/components/ArchivoSeleccionado";
import DocumentoDropzone from "@/pages/Analisis/components/DocumentoDropzone";
import type { CargaDocumentoControl } from "@/pages/Analisis/hooks/useCargaDocumento";

export default function SeleccionDocumento({
  control,
}: {
  control: CargaDocumentoControl;
}) {
  return (
    <div className="document-selection">
      {control.camposLlenos > 0 && (
        <div className="document-preserved" role="status">
          <Icon name="info" size={15} />
          <span>
            {control.actualizarExtraidos
              ? "Se actualizarán los datos extraídos y se conservarán tus ediciones."
              : control.camposLlenos === 1
                ? "Ya completaste 1 campo. Se respetará y solo se completarán los campos vacíos."
                : "Ya completaste " +
                  control.camposLlenos +
                  " campos. Se respetarán y solo se completarán los campos vacíos."}
          </span>
        </div>
      )}
      {control.hayDatosExtraidos && (
        <label className="document-refresh">
          <input
            type="checkbox"
            checked={control.actualizarExtraidos}
            onChange={(event) =>
              control.setActualizarExtraidos(event.target.checked)
            }
          />
          Actualizar también los datos extraídos anteriormente
        </label>
      )}
      <DocumentoDropzone
        onSelect={control.seleccionarArchivo}
        showSelectButton
      />
      {control.archivo && (
        <ArchivoSeleccionado
          archivo={control.archivo}
          mostrarProgreso
          onRemove={control.quitarArchivo}
        />
      )}
      {control.mensajeError && (
        <p className="document-selection__error" role="alert">
          <Icon name="alert" size={14} />
          {control.mensajeError}
        </p>
      )}
    </div>
  );
}
