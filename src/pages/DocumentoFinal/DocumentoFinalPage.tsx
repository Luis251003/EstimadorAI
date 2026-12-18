import { MENSAJES } from "@/config/documentoFinal";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "@/components/Button/Button";
import Icon from "@/components/Icon/Icon";
import { useDocumentoFinal } from "@/hooks/useDocumentoFinal";
import { useExportacion } from "@/hooks/useExportacion";
import DocumentoFinalKpis from "@/pages/DocumentoFinal/components/DocumentoFinalKpis";
import DocumentoPreview from "@/pages/DocumentoFinal/components/DocumentoPreview";
import ExportPanel from "@/pages/DocumentoFinal/components/ExportPanel";
import StageFooter from "@/layouts/StageFooter/StageFooter";
import { getStepById, getPreviousStep } from "@/config/steps";
import { useToast } from "@/hooks/useToast";
import InsigniaFase from "@/components/Etiqueta/InsigniaFase";
import "@/pages/DocumentoFinal/DocumentoFinalPage.css";

export default function DocumentoFinalPage() {
  const navigate = useNavigate();
  const documento = useDocumentoFinal();
  const exportacion = useExportacion(documento.modelo);
  const { bloqueos } = documento.modelo;
  const bloqueo = bloqueos.length
    ? MENSAJES.bloqueo
    : documento.observaciones.length > 500
      ? "Reduce las observaciones a 500 caracteres."
      : "";
  const causa =
    bloqueo ||
    (exportacion.generando || documento.guardando ? MENSAJES.ocupado : "");
  const { mostrarToast } = useToast();
  const paso = getStepById("documento-final");
  const anterior = getPreviousStep(paso.id)!;
  const [error, setError] = useState("");
  const titulo = useRef<HTMLHeadingElement>(null);
  const activa = useRef(false);

  useEffect(() => {
    activa.current = true;
    titulo.current?.focus({ preventScroll: true });
    return () => {
      activa.current = false;
    };
  }, []);

  async function finalizar() {
    setError("");
    try {
      if (causa) return;
      await documento.completarDocumento(documento.modelo);
      if (activa.current) {
        mostrarToast("Estimación guardada en Historial");
        navigate(getStepById("analisis").path, { replace: true });
      }
    } catch (error: unknown) {
      if (activa.current)
        setError(
          error instanceof Error
            ? error.message
            : "No se pudo finalizar la estimación.",
        );
    }
  }

  return (
    <section className="documento-final-page">
      <header className="documento-final-page__encabezado">
        <div>
          <h1 ref={titulo} tabIndex={-1}>
            Documento final de estimación
          </h1>
          <p>
            Revisa el resumen ejecutivo consolidado, personaliza las secciones
            del entregable y exporta la propuesta en PDF, Excel o Word.
          </p>
        </div>
        <InsigniaFase
          stepId="documento-final"
          className="documento-final-page__badge"
        />
      </header>
      {bloqueos[0] && (
        <div className="notice notice--warning" role="alert">
          <Icon name="alert" /> Revisa las etapas desactualizadas o con datos
          pendientes: {bloqueos.map((b) => b.label).join(", ")}.
          <Button onClick={() => navigate(bloqueos[0]!.path)}>
            Ir a {bloqueos[0].label}
          </Button>
        </div>
      )}
      {documento.observaciones.length > 500 && <p role="alert">{bloqueo}</p>}
      <DocumentoFinalKpis modelo={documento.modelo} />
      <div className="documento-final-page__grid">
        <DocumentoPreview modelo={documento.modelo} />
        <ExportPanel
          seleccion={documento.seleccion}
          observaciones={documento.observaciones}
          bloqueo={documento.guardando ? MENSAJES.ocupado : bloqueo}
          fallido={exportacion.fallido}
          generando={exportacion.generando}
          onCambioSeccion={documento.cambiarSeccion}
          onObservaciones={documento.setObservaciones}
          onDescargar={(formato) => void exportacion.descargar(formato)}
        />
      </div>
      <StageFooter
        pathname={paso.path}
        etiquetaAnterior={`Volver a ${anterior.label}`}
        etiquetaContinuar="Finalizar y guardar en Historial"
        motivoContinuar={causa || null}
        processing={documento.guardando}
        error={error}
        onContinue={finalizar}
      />
    </section>
  );
}
