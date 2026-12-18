import Button from "@/components/Button/Button";
import Icon from "@/components/Icon/Icon";
import FilterPopover from "@/components/FilterPopover/FilterPopover";
import { OPCIONES_COMPLEJIDAD } from "@/components/ChipComplejidad/ChipComplejidad";
import type { FiltrosRequerimientos } from "@/pages/Requerimientos/utils/filtrarRequerimientos";

interface Props {
  filtros: FiltrosRequerimientos;
  onChange: (filtros: FiltrosRequerimientos) => void;
  onAgregar: () => void;
}
export default function BarraRequerimientos({
  filtros,
  onChange,
  onAgregar
}: Props) {
  return (
    <div className="requerimientos-barra">
      <div className="requerimientos-barra__filtros">
        <div className="requerimientos-busqueda">
          <Icon name="search" size={15} />
          <input
            aria-label="Buscar por código o nombre"
            placeholder="Buscar por código o nombre"
            value={filtros.busqueda}
            onChange={(event) =>
              onChange({ ...filtros, busqueda: event.target.value })
            }
          />
        </div>
        <FilterPopover
          label="Complejidad código"
          title="Seleccionar Complejidad del Código"
          options={OPCIONES_COMPLEJIDAD}
          value={filtros.complejidadCodigo}
          onApply={(complejidadCodigo) =>
            onChange({ ...filtros, complejidadCodigo })
          }
        />
        <FilterPopover
          label="Complejidad requerimiento"
          title="Seleccionar Complejidad del Requerimiento"
          options={OPCIONES_COMPLEJIDAD}
          value={filtros.complejidadRequerimiento}
          onApply={(complejidadRequerimiento) =>
            onChange({ ...filtros, complejidadRequerimiento })
          }
        />
      </div>
      <Button
        variant="primary"
        icon="plus"
        onClick={onAgregar}
      >
        Agregar requerimiento
      </Button>
    </div>
  );
}
