import type { TabId } from "@/config/pestanasFactores";
import TarjetaKpi from "@/components/Kpi/TarjetaKpi";
import { formatearHorasFactor } from "@/pages/Factores/Factores/utils/formatosFactores";

interface ResumenFactoresProps {
  base: number | null;
  esfuerzoFactores: number | null;
  esfuerzoAcumulado: number | null;
  seccion: TabId;
}

const esfuerzos: Record<TabId, string> = {
  "comunes-especificos": "Esfuerzo de factores comunes y específicos",
  testing: "Esfuerzo de Testing",
  estaticos: "Esfuerzo Estáticos",
  "soporte-ito": "Esfuerzo Soporte ITO",
  riesgos: "Esfuerzo de Riesgos",
};

export default function ResumenFactores({
  base,
  esfuerzoFactores,
  esfuerzoAcumulado,
  seccion,
}: ResumenFactoresProps) {
  const etiquetas = [
    seccion === "comunes-especificos"
      ? "Esfuerzo base de Desarrollo"
      : "Esfuerzo acumulado previo",
    esfuerzos[seccion],
    "Esfuerzo total acumulado",
  ];
  return (
    <div className="factores-resumen" aria-live="polite" aria-atomic="true">
      {[base, esfuerzoFactores, esfuerzoAcumulado].map((valor, indice) => (
        <TarjetaKpi
          key={etiquetas[indice]}
          etiqueta={etiquetas[indice] ?? ""}
          valor={formatearHorasFactor(valor)}
          className={
            "factores-resumen__tarjeta" +
            (indice === 2 ? " factores-resumen__tarjeta--acumulado" : "")
          }
        />
      ))}
    </div>
  );
}
