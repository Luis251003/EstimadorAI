import Icon from "@/components/Icon/Icon";
import TarjetaKpi from "@/components/Kpi/TarjetaKpi";
import type { VistaDiasGestion } from "@/hooks/useDiasGestion";
import { formatearEntero, formatearHoras } from "@/utils/formatosEstimacion";
import CapacidadCard from "./CapacidadCard";
import EquipoCard from "./EquipoCard";
import DiasTable from "./DiasTable";

export default function DiasPorFase({ vista }: { vista: VistaDiasGestion }) {
  const { totalDias, esfuerzoTecnicoHoras, faseMasLarga } = vista.resultado;
  return (
    <>
      <div
        className="dg-kpis"
        role="group"
        aria-label="Indicadores de días por fase"
      >
        <TarjetaKpi
          className="fases-costos-kpi"
          icono={<Icon name="calendar" size={18} />}
          etiqueta="Duración total"
          valor={`${formatearEntero(totalDias)} días laborales`}
        />
        <TarjetaKpi
          className="fases-costos-kpi"
          icono={<Icon name="users" size={18} />}
          etiqueta="Esfuerzo técnico"
          valor={formatearHoras(esfuerzoTecnicoHoras)}
        />
        <TarjetaKpi
          className="fases-costos-kpi"
          icono={<Icon name="trending-up" size={18} />}
          etiqueta="Fase más larga"
          valor={
            faseMasLarga
              ? `${faseMasLarga.nombre}, ${formatearEntero(faseMasLarga.dias)} días`
              : "—"
          }
        />
      </div>
      <DiasTable vista={vista} />
      <div className="dg-tarjetas">
        <CapacidadCard vista={vista} />
        <EquipoCard
          equipo={vista.resultado.equipo}
          cambiarPersonas={vista.cambiarPersonas}
        />
      </div>
    </>
  );
}
