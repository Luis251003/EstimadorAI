import TarjetaKpi from "@/components/Kpi/TarjetaKpi";
import type { RolesTotals } from "@/models/RolesCostos/RolesCostos";
import {
  formatPEN,
  formatearHoras,
  formatearPorcentajeRol,
} from "@/utils/formatosEstimacion";

export default function RolesKpis({ totales }: { totales: RolesTotals }) {
  const {
    horasAsignadas,
    tarifaPonderada,
    porcentajeDistribuido,
    rolesActivos,
  } = totales;
  const distribucion =
    porcentajeDistribuido === null
      ? undefined
      : formatearPorcentajeRol(porcentajeDistribuido) +
        " de horas distribuidas";
  const tarifa = formatPEN(tarifaPonderada ?? 0) + " / h";

  return (
    <div className="roles-costos-kpis" aria-live="polite" aria-atomic="true">
      <TarjetaKpi
        etiqueta="Esfuerzo Total Asignado"
        valor={formatearHoras(horasAsignadas)}
        detalle={distribucion}
        className="roles-costos-kpi"
      />
      <TarjetaKpi
        etiqueta="Tarifa Promedio Ponderada"
        valor={tarifa}
        className="roles-costos-kpi"
      />
      <TarjetaKpi
        etiqueta="Roles Activos"
        valor={rolesActivos}
        detalle="Perfiles asignado"
        className="roles-costos-kpi"
      />
    </div>
  );
}
