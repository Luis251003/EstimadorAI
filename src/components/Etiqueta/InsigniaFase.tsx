import Etiqueta from "@/components/Etiqueta/Etiqueta";
import { getPhaseBadge, type StepId } from "@/config/steps";

export default function InsigniaFase({
  stepId,
  className = "",
}: {
  stepId: StepId;
  className?: string;
}) {
  return (
    <Etiqueta variante="fase" className={"etiqueta--fase " + className}>
      {getPhaseBadge(stepId)}
    </Etiqueta>
  );
}
