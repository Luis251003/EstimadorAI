import { SUBTITULO_DISTRIBUCION } from "@/config/fasesCostos";
import { getNextStep, getPreviousStep } from "@/config/steps";
import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import InsigniaFase from "@/components/Etiqueta/InsigniaFase";
import StageFooter from "@/layouts/StageFooter/StageFooter";
import { useFasesCostos } from "@/hooks/useFasesCostos";
import DistribucionFasesTable from "@/pages/FasesCostos/components/DistribucionFasesTable";
import HorasPorFaseTable from "@/pages/FasesCostos/components/HorasPorFaseTable";
import FasesCostosKpis from "@/pages/FasesCostos/components/FasesCostosKpis";
import DetalleRolDrawer from "@/pages/FasesCostos/components/DetalleRolDrawer";
import "@/pages/FasesCostos/FasesCostosPage.css";

export type PestanaFases = "distribucion" | "horas";

export default function FasesCostosPage({
  pestaña = "distribucion",
}: {
  pestaña?: PestanaFases;
}) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const esDistribucion = pestaña === "distribucion";
  const anterior = getPreviousStep("fases-costos")!;
  const siguiente = getNextStep("fases-costos")!;
  const fases = useFasesCostos();
  const [error, setError] = useState("");
  const titulo = useRef<HTMLHeadingElement>(null);
  const activa = useRef(false);

  useEffect(() => {
    activa.current = true;
    titulo.current?.focus({ preventScroll: true });
    return () => {
      activa.current = false;
    };
  }, [pestaña]);

  async function continuar() {
    setError("");
    try {
      await fases.completarFasesCostos();
      if (activa.current) navigate(siguiente.path);
    } catch (reason: unknown) {
      if (activa.current)
        setError(
          reason instanceof Error
            ? reason.message
            : "No se pudo completar Fases y horas.",
        );
    }
  }

  function cambiarPestana(pestana: PestanaFases) {
    setError("");
    navigate(`/fases-costos/${pestana}`);
  }

  function navegarPestana(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const siguiente = esDistribucion ? "horas" : "distribucion";
    cambiarPestana(siguiente);
  }

  return (
    <section className="fases-costos-page">
      <header className="fases-costos-page__encabezado">
        <div>
          <h1 ref={titulo} tabIndex={-1}>
            Fases y horas
          </h1>
          <p>
            {esDistribucion
              ? "Visualiza la distribución de horas a lo largo de las 6 fases del ciclo de vida del proyecto."
              : SUBTITULO_DISTRIBUCION}
          </p>
        </div>
        <InsigniaFase stepId="fases-costos" />
      </header>
      <nav
        className="fases-costos-pestanas"
        role="tablist"
        aria-label="Vistas de fases y horas"
        onKeyDown={navegarPestana}
      >
        <button
          type="button"
          role="tab"
          aria-selected={esDistribucion}
          onClick={() => cambiarPestana("distribucion")}
        >
          Distribución
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={pestaña === "horas"}
          onClick={() => cambiarPestana("horas")}
        >
          Horas por Fase
        </button>
      </nav>
      {esDistribucion ? (
        <DistribucionFasesTable
          filas={fases.filas}
          onCambiarPorcentaje={fases.cambiarPorcentaje}
        />
      ) : (
        <>
          <FasesCostosKpis
            totalHoras={fases.totalHoras}
            faseMayor={fases.faseMayor}
          />
          <HorasPorFaseTable
            filas={fases.filas}
            totalPorFase={fases.totalPorFase}
            totalHoras={fases.totalHoras}
            onDetalle={fases.onDetalle}
          />
        </>
      )}
      <StageFooter
        pathname={pathname}
        etiquetaAnterior={
          esDistribucion
            ? `Volver a ${anterior.label}`
            : "Volver a Distribución"
        }
        etiquetaContinuar={
          esDistribucion
            ? "Continuar a Horas por Fase"
            : `Continuar a ${siguiente.label}`
        }
        onPrevious={() =>
          esDistribucion
            ? navigate(anterior.path)
            : cambiarPestana("distribucion")
        }
        motivoContinuar={fases.motivoBloqueo}
        processing={fases.guardando}
        error={error}
        onContinue={() =>
          esDistribucion ? cambiarPestana("horas") : void continuar()
        }
      />
      {fases.filaDetalle && (
        <DetalleRolDrawer
          fila={fases.filaDetalle}
          onClose={() => fases.onDetalle(null)}
        />
      )}
    </section>
  );
}
