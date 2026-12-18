import { useEffect, useRef } from "react";
import EstadoEnDesarrollo from "@/components/StagePlaceholder/EstadoEnDesarrollo";
import type { StepId } from "@/config/steps";
import InsigniaFase from "@/components/Etiqueta/InsigniaFase";
export default function StagePlaceholder({
  title,
  stepId,
}: {
  title: string;
  stepId: StepId;
}) {
  const encabezado = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    encabezado.current?.focus({ preventScroll: true });
  }, [title]);
  return (
    <section className="stage-placeholder">
      <InsigniaFase stepId={stepId} />
      <h1 ref={encabezado} tabIndex={-1}>
        {title}
      </h1>
      <EstadoEnDesarrollo />
    </section>
  );
}
