import Icon from "@/components/Icon/Icon";
import TarjetaKpi from "@/components/Kpi/TarjetaKpi";
import type { TotalesRequerimientos } from "@/utils/calculoRequerimientos";
import {
  formatearTamano,
  formatearEsfuerzo,
} from "@/pages/Requerimientos/utils/formatosRequerimientos";

export default function ResumenRequerimientos({
  totales,
}: {
  totales: TotalesRequerimientos;
}) {
  return (
    <div
      className="requerimientos-resumen"
      aria-live="polite"
      aria-atomic="true"
    >
      <TarjetaKpi
        className="requerimientos-resumen__tarjeta"
        etiqueta="Número de requerimientos"
        valor={totales.cantidad}
        icono={
          <span className="requerimientos-resumen__icono">
            <Icon name="checklist" size={17} />
          </span>
        }
      />
      <TarjetaKpi
        className="requerimientos-resumen__tarjeta"
        etiqueta="Tamaño total"
        valor={formatearTamano(totales.tamanoTotal)}
        icono={
          <span className="requerimientos-resumen__icono">
            <Icon name="ruler" size={17} />
          </span>
        }
      />
      <TarjetaKpi
        className="requerimientos-resumen__tarjeta requerimientos-resumen__tarjeta--esfuerzo"
        etiqueta="Esfuerzo total"
        valor={formatearEsfuerzo(totales.esfuerzo, true)}
        icono={
          <span className="requerimientos-resumen__icono">
            <Icon name="clock" size={17} />
          </span>
        }
      />
    </div>
  );
}