import { getNextStep, getPreviousStep } from "@/config/steps";
import { PESTANAS_ESTIMACION_FINAL } from "@/config/estimacionFinal";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Icon from "@/components/Icon/Icon";
import InsigniaFase from "@/components/Etiqueta/InsigniaFase";
import { useCronograma } from "@/hooks/useCronograma";
import StageFooter from "@/layouts/StageFooter/StageFooter";
import CronogramaKpis from "@/pages/Cronograma/components/CronogramaKpis";
import PlanificacionTemporalCard from "@/pages/Cronograma/components/PlanificacionTemporalCard";
import FaseDetalleDrawer from "@/pages/Cronograma/components/FaseDetalleDrawer";
import FaseConfigDrawer from "@/pages/Cronograma/components/FaseConfigDrawer";
import { SUBTITULO_CRONOGRAMA } from "@/config/cronograma";
import "@/pages/Cronograma/CronogramaPage.css";

export default function CronogramaPage() {
  const navigate = useNavigate();
  const siguiente = getNextStep("cronograma")!;
  const cronograma = useCronograma();
  const titulo = useRef<HTMLHeadingElement>(null);
  const activa = useRef(false);
  const [error, setError] = useState("");

  useEffect(() => {
    activa.current = true;
    titulo.current?.focus({ preventScroll: true });
    return () => {
      activa.current = false;
    };
  }, []);

  async function continuar() {
    setError("");
    try {
      await cronograma.completarCronograma();
      if (activa.current) navigate(siguiente.path);
    } catch (error: unknown) {
      if (activa.current)
        setError(
          error instanceof Error
            ? error.message
            : "No se pudo completar Cronograma.",
        );
    }
  }

  const seleccion = cronograma.seleccion;
  return (
    <section className="cronograma-page">
      <header className="cronograma-page__encabezado">
        <div>
          <h1 ref={titulo} tabIndex={-1}>
            Cronograma y plan de trabajo
          </h1>
          <p>{SUBTITULO_CRONOGRAMA}</p>
        </div>
        <InsigniaFase stepId="cronograma" />
      </header>
      <CronogramaKpis totals={cronograma.totals} />
      <PlanificacionTemporalCard
        filas={cronograma.filas}
        totals={cronograma.totals}
        horizonte={cronograma.horizonte}
        onHorizonte={cronograma.setHorizonte}
        faseDrawer={seleccion?.fila.id ?? null}
        tipoDrawer={seleccion?.drawer.tipo ?? null}
        onDetalle={cronograma.abrirDetalle}
        onConfigurar={cronograma.abrirConfigurar}
      />
      {error && (
        <div
          className="notice notice--danger cronograma-page__error"
          role="alert"
        >
          <Icon name="alert-circle" size={16} />
          <span>{error}</span>
        </div>
      )}
      <StageFooter
        pathname="/cronograma"
        etiquetaAnterior={`Volver a ${getPreviousStep("cronograma")!.label}`}
        onPrevious={() => navigate(PESTANAS_ESTIMACION_FINAL[1].path)}
        etiquetaContinuar={`Continuar a ${siguiente.label}`}
        processing={cronograma.guardando}
        onContinue={() => void continuar()}
      />
      {seleccion?.drawer.tipo === "detalle" && (
        <FaseDetalleDrawer
          fila={seleccion.fila}
          equipo={cronograma.equipo}
          jornada={cronograma.resultado.jornada}
          onClose={cronograma.cerrarDrawer}
        />
      )}
      {seleccion?.drawer.tipo === "configurar" && (
        <FaseConfigDrawer
          fila={seleccion.fila}
          anterior={seleccion.anterior}
          entradas={cronograma.estimacion.cronograma}
          onClose={cronograma.cerrarDrawer}
          onSave={cronograma.guardarCronograma}
        />
      )}
    </section>
  );
}
