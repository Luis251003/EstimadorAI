import Button from "@/components/Button/Button";
import Icon from "@/components/Icon/Icon";
import Modal from "@/components/Modal/Modal";
import type {GeneracionRequerimientosControl} from "@/pages/Requerimientos/hooks/useRequerimientos"
import "@/pages/Analisis/components/GeneracionRequerimientosModal.css";

export default function GeneracionRequerimientosModal({
  control,
}: {
  control: GeneracionRequerimientosControl;
}) {
  if (control.estado === "cerrado") return null;
  if (control.estado === "error")
    return (
      <Modal
        title="No pudimos generar los requerimientos"
        titleIcon="alert-circle"
        tone="danger"
        size="compact"
        onClose={control.volverAlFormulario}
        footer={
          <>
            <Button onClick={control.volverAlFormulario}>
              Volver al formulario
            </Button>
            <Button variant="primary" onClick={control.reintentar}>
              Reintentar
            </Button>
          </>
        }
      >
        <p className="generation-error">
          {control.borradorGuardado
            ? "Ocurrió un problema al analizar la información. Tus datos están guardados."
            : control.error}
        </p>
        {control.borradorGuardado && control.error && (
          <p className="generation-error">{control.error}</p>
        )}
      </Modal>
    );
  return (
    <Modal
      title="Análisis de requerimientos"
      description={
        control.nombreProyecto +
        " · " +
        control.totalNecesidades +
        (control.totalNecesidades === 1
          ? " necesidad funcional"
          : " necesidades funcionales")
      }
      showClose={false}
      disableBackdropClose
      size="compact"
      onClose={control.solicitarCancelacion}
      footer={
        control.confirmarCancelacion ? (
          <div className="generation-cancel">
            <div>
              <strong>
                <Icon name="alert" size={14} />
                ¿Cancelar el análisis?
              </strong>
              <small>No se generará ningún requerimiento.</small>
            </div>
            <Button
              variant="ghost"
              className="generation-cancel__confirm"
              onClick={control.cancelar}
            >
              Sí, cancelar
            </Button>
            <Button variant="primary" onClick={control.seguirAnalizando}>
              Seguir analizando
            </Button>
          </div>
        ) : (
          <Button onClick={control.solicitarCancelacion}>Cancelar</Button>
        )
      }
    >
      <div className="generation-progress" role="status" aria-live="polite">
        <Icon name="loader" className="spin generation-spinner" size={40} />
        <strong>
          {control.estado === "guardando"
            ? "Guardando tus datos"
            : "Generando requerimientos"}
        </strong>
        <p>Esto puede tardar unos minutos. No cierres esta ventana.</p>
      </div>
    </Modal>
  );
}