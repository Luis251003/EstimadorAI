import Etiqueta from "@/components/Etiqueta/Etiqueta";
import { etiquetaVariantes } from "@/components/Etiqueta/etiquetaVariantes";
import type { Complejidad } from "@/models/Requerimientos/Requerimiento";
export const OPCIONES_COMPLEJIDAD: readonly {
  value: Complejidad;
  label: string;
}[] = (["simple", "promedio", "complejo"] as const).map((value) => ({
  value,
  label: etiquetaVariantes[value].texto,
}));
export default function ChipComplejidad({
  complejidad,
}: {
  complejidad: Complejidad | null;
}) {
  return complejidad ? <Etiqueta variante={complejidad} /> : <span>—</span>;
}
