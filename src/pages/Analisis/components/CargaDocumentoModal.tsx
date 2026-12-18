import Button from "@/components/Button/Button";
import Icon from "@/components/Icon/Icon";
import Modal from "@/components/Modal/Modal";
import SeleccionDocumento from "@/pages/Analisis/components/SeleccionDocumento";
import ProgresoExtraccion from "@/pages/Analisis/components/ProgresoExtraccion";
import ResultadoExtraccion from "@/pages/Analisis/components/ResultadoExtraccion";
import ErrorExtraccion from "@/pages/Analisis/components/ErrorExtraccion";
import type { CargaDocumentoControl } from "@/pages/Analisis/hooks/useCargaDocumento";
import "@/pages/Analisis/components/CargaDocumentoModal.css";

export default function CargaDocumentoModal({
  control,
}: {
  control: CargaDocumentoControl;
}) {
  if (control.estado === "cerrado") return null;
  const titles = {
    seleccion: "Cargar documento",
    analizando: "Analizando documento",
    completado: "Análisis completado",
    error: "No pudimos leer el documento",
  };
  const processing = control.estado === "analizando";
  const cancelFooter = (
    <div className="extraction-cancel">
      <div className="extraction-cancel__copy">
        <strong>
          <Icon name="alert" size={14} />
          ¿Cancelar el análisis?
        </strong>
        <p>No se completará ningún campo.</p>
      </div>
      <div className="extraction-cancel__actions">
        <Button
          variant="ghost"
          className="extraction-cancel__confirm"
          onClick={control.cancelarAnalisis}
        >
          Sí, cancelar
        </Button>
        <Button variant="primary" onClick={control.seguirAnalizando}>
          Seguir analizando
        </Button>
      </div>
    </div>
  );
  const footer =
    control.estado === "seleccion" ? (
      <>
        <Button onClick={control.cerrar}>Cancelar</Button>
        <Button
          variant="primary"
          icon="sparkles"
          disabled={!control.archivo}
          onClick={() => void control.analizar()}
        >
          Completar campos
        </Button>
      </>
    ) : processing ? (
      control.confirmarCancelacion ? (
        cancelFooter
      ) : (
        <Button onClick={control.cerrar}>Cancelar</Button>
      )
    ) : control.estado === "error" ? (
      <>
        <Button onClick={control.cargarOtro}>Cargar otro documento</Button>
        <Button
          variant="primary"
          icon="refresh"
          onClick={() => void control.analizar()}
        >
          Reintentar
        </Button>
      </>
    ) : (
      <Button variant="primary" onClick={control.cerrar}>
        Continuar
      </Button>
    );
  return (
    <Modal
      title={titles[control.estado]}
      onClose={control.cerrar}
      footer={footer}
      size="compact"
      showClose={!processing}
      disableBackdropClose={processing}
      {...(control.estado === "error"
        ? { titleIcon: "alert-circle" as const, tone: "danger" as const }
        : control.estado === "completado"
          ? { titleIcon: "check" as const, tone: "success" as const }
          : {})}
    >
      <div aria-live="polite">
        {control.estado === "seleccion" && (
          <SeleccionDocumento control={control} />
        )}
        {processing && <ProgresoExtraccion control={control} />}
        {control.estado === "completado" && control.resumen && (
          <ResultadoExtraccion resumen={control.resumen} />
        )}
        {control.estado === "error" && <ErrorExtraccion control={control} />}
      </div>
    </Modal>
  );
}
