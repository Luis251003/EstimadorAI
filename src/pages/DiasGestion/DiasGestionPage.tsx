import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import InsigniaFase from "@/components/Etiqueta/InsigniaFase";
import Pestanas from "@/components/Pestanas/Pestanas";
import {
  PESTANAS_DIAS_GESTION,
  SUBTITULOS_DIAS_GESTION,
} from "@/config/gestion";
import { getNextStep, getPreviousStep, getStepById } from "@/config/steps";
import { useDiasGestion } from "@/hooks/useDiasGestion";
import StageFooter from "@/layouts/StageFooter/StageFooter";
import DiasPorFase from "./components/DiasPorFase";
import GestionTable from "./components/GestionTable";
import "./DiasGestionPage.css";

const paso = getStepById("dias-gestion");
const anterior = getPreviousStep(paso.id)!;
const siguiente = getNextStep(paso.id)!;
const [dias, gestion] = PESTANAS_DIAS_GESTION;

export default function DiasGestionPage() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const vista = useDiasGestion();
  const [error, setError] = useState("");
  const titulo = useRef<HTMLHeadingElement>(null);
  const activa = useRef(false);
  const tab = pathname.replace(/\/$/, "") === gestion.path ? gestion : dias;
  const esDias = tab.id === "dias";

  useEffect(() => {
    activa.current = true;
    titulo.current?.focus({ preventScroll: true });
    return () => {
      activa.current = false;
    };
  }, []);

  async function continuar() {
    if (vista.bloqueo || vista.guardando) return;
    if (esDias) return navigate(gestion.path);
    setError("");
    try {
      await vista.completarDiasGestion();
      if (activa.current) navigate(siguiente.path);
    } catch (reason: unknown) {
      if (activa.current)
        setError(
          reason instanceof Error
            ? reason.message
            : "No se pudo guardar Días y Gestión.",
        );
    }
  }

  return (
    <section className="fases-costos-page dias-gestion">
      <header className="fases-costos-page__encabezado">
        <div>
          <h1 ref={titulo} tabIndex={-1}>
            Gestión del proyecto
          </h1>
          <p>{SUBTITULOS_DIAS_GESTION[tab.id]}</p>
        </div>
        <InsigniaFase stepId={paso.id} />
      </header>
      <Pestanas
        seccion={tab.id}
        opciones={PESTANAS_DIAS_GESTION}
        prefijo={paso.id}
        titulo={paso.label}
      />
      <div
        key={vista.revisionSesion}
        role="tabpanel"
        id={`${paso.id}-panel-${tab.id}`}
        aria-labelledby={`${paso.id}-tab-${tab.id}`}
      >
        {esDias ? (
          <DiasPorFase vista={vista} />
        ) : (
          <GestionTable vista={vista} />
        )}
      </div>
      <StageFooter
        pathname={pathname}
        etiquetaAnterior={
          esDias ? "Volver a Horas por Fase" : `Volver a ${dias.label}`
        }
        onPrevious={() =>
          navigate(esDias ? `${anterior.path}/horas` : dias.path)
        }
        etiquetaContinuar={`Continuar a ${esDias ? gestion.label : siguiente.label}`}
        processing={vista.guardando}
        error={error}
        motivoContinuar={vista.bloqueo}
        onContinue={() => void continuar()}
      />
    </section>
  );
}
