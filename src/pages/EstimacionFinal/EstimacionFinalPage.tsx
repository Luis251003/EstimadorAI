import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import InsigniaFase from "@/components/Etiqueta/InsigniaFase";
import Pestanas from "@/components/Pestanas/Pestanas";
import { PESTANAS_ESTIMACION_FINAL } from "@/config/estimacionFinal";
import { PESTANAS_DIAS_GESTION } from "@/config/gestion";
import { getNextStep, getPreviousStep, getStepById } from "@/config/steps";
import { SUBTITULO_DISTRIBUCION } from "@/config/fasesCostos";
import { useEstimacionFinal } from "@/hooks/useEstimacionFinal";
import StageFooter from "@/layouts/StageFooter/StageFooter";
import type { VistaFases } from "@/models/FasesCostos/FasesCostos";
import HorasCostoTab from "./components/HorasCostoTab";
import FtesTab from "./components/FtesTab";
import "./EstimacionFinalPage.css";

const paso = getStepById("estimacion-final");
const anterior = getPreviousStep(paso.id)!;
const siguiente = getNextStep(paso.id)!;
const [distribucion, ftes] = PESTANAS_ESTIMACION_FINAL;

export default function EstimacionFinalPage() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { resultado, completarEstimacionFinal, guardando, revisionSesion } =
    useEstimacionFinal();
  const [vista, setVista] = useState<VistaFases>("horas");
  const [error, setError] = useState("");
  const titulo = useRef<HTMLHeadingElement>(null);
  const activa = useRef(false);
  const esFtes = pathname.replace(/\/$/, "") === ftes.path;
  const tab = esFtes ? ftes : distribucion;

  useEffect(() => {
    activa.current = true;
    titulo.current?.focus({ preventScroll: true });
    setVista("horas");
    setError("");
    return () => {
      activa.current = false;
    };
  }, [revisionSesion]);

  async function continuar() {
    if (guardando) return;
    if (!esFtes) return navigate(ftes.path);
    setError("");
    try {
      await completarEstimacionFinal();
      if (activa.current) navigate(siguiente.path);
    } catch (reason: unknown) {
      if (activa.current)
        setError(
          reason instanceof Error
            ? reason.message
            : "No se pudo confirmar la estimación.",
        );
    }
  }

  return (
    <section className="fases-costos-page estimacion-final">
      <header className="fases-costos-page__encabezado">
        <div>
          <h1 ref={titulo} tabIndex={-1}>
            {paso.label}
          </h1>
          <p>{SUBTITULO_DISTRIBUCION}</p>
        </div>
        <InsigniaFase stepId={paso.id} />
      </header>
      <Pestanas
        seccion={tab.id}
        opciones={PESTANAS_ESTIMACION_FINAL}
        prefijo={paso.id}
        titulo={paso.label}
      />
      <div
        role="tabpanel"
        id={`${paso.id}-panel-${tab.id}`}
        aria-labelledby={`${paso.id}-tab-${tab.id}`}
      >
        {esFtes ? (
          <FtesTab resultado={resultado} />
        ) : (
          <HorasCostoTab
            resultado={resultado}
            vista={vista}
            onChange={setVista}
          />
        )}
      </div>
      <StageFooter
        pathname={pathname}
        processing={guardando}
        error={error}
        etiquetaAnterior={`Volver a ${esFtes ? distribucion.label : anterior.label}`}
        etiquetaContinuar={`Continuar a ${esFtes ? siguiente.label : ftes.label}`}
        onPrevious={() =>
          navigate(esFtes ? distribucion.path : PESTANAS_DIAS_GESTION[1].path)
        }
        onContinue={() => void continuar()}
      />
    </section>
  );
}
