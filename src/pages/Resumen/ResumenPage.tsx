import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import InsigniaFase from "@/components/Etiqueta/InsigniaFase";
import { useEstimacion } from "@/hooks/useEstimacion";
import { useResumenEstimacion } from "@/hooks/useResumenEstimacion";
import StageFooter from "@/layouts/StageFooter/StageFooter";
import ConfirmarCierreModal from "@/pages/Resumen/components/ConfirmarCierreModal";
import ConsolidadoTable from "@/pages/Resumen/components/ConsolidadoTable";
import DistribucionBar from "@/pages/Resumen/components/DistribucionBar";
import ResumenKpis from "@/pages/Resumen/components/ResumenKpis";
import "@/pages/Resumen/ResumenPage.css";

export default function ResumenPage() {
  const navigate = useNavigate();
  const { completarResumen, guardando } = useEstimacion();
  const { filas, totales, motivoBloqueo } = useResumenEstimacion();
  const [abierto, setAbierto] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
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

  async function confirmar() {
    if (confirmando) return;
    setConfirmando(true);
    setError("");
    try {
      await completarResumen();
      if (activa.current) navigate("/roles-costos");
    } catch (error) {
      if (activa.current)
        setError(
          error instanceof Error
            ? error.message
            : "No se pudo guardar el resumen.",
        );
    } finally {
      if (activa.current) setConfirmando(false);
    }
  }

  return (
    <section className="resumen-page">
      <header className="resumen-page__encabezado">
        <div>
          <h1 ref={titulo} tabIndex={-1}>
            Resumen de estimación
          </h1>
          <p>
            Consolidado general del esfuerzo calculado por origen y distribuido
            por disciplina antes de la planificación de roles y tarifa.
          </p>
        </div>
        <InsigniaFase stepId="resumen" />
      </header>
      <ResumenKpis totales={totales} />
      <ConsolidadoTable filas={filas} totales={totales} />
      <DistribucionBar porcentajes={totales.porcentajes} />
      <StageFooter
        pathname="/resumen"
        etiquetaAnterior="Volver a Factores"
        etiquetaContinuar="Continuar a Roles y Tarifa"
        motivoContinuar={motivoBloqueo}
        processing={guardando}
        onContinue={() => {
          setError("");
          setAbierto(true);
        }}
      />
      {abierto && (
        <ConfirmarCierreModal
          totales={totales}
          guardando={confirmando}
          error={error}
          onClose={() => setAbierto(false)}
          onConfirm={() => void confirmar()}
        />
      )}
    </section>
  );
}
