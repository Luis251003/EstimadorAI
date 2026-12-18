import TarjetaKpi from "@/components/Kpi/TarjetaKpi";
import type { DocumentoFinal } from "@/models/DocumentoFinal/DocumentoFinal";

export default function DocumentoFinalKpis({
  modelo,
}: {
  modelo: DocumentoFinal;
}) {
  return (
    <div
      className="documento-final-kpis"
      aria-label="Indicadores ejecutivos"
      role="group"
      aria-live="polite"
    >
      {modelo.indicadores.map((indicador, i) => (
        <TarjetaKpi
          key={indicador.etiqueta}
          {...indicador}
          className={
            "documento-final-kpi" +
            (i === 1 ? " documento-final-kpi--primary" : "")
          }
        />
      ))}
    </div>
  );
}
