import { Link } from "react-router-dom";
import ControlPersonas from "@/components/ControlPersonas/ControlPersonas";
import Icon from "@/components/Icon/Icon";
import { MIN_PERSONAS_ROL, MAX_PERSONAS_ROL } from "@/config/gestion";
import { getStepById } from "@/config/steps";
import type { FilaEquipoProyecto } from "@/models/DiasGestion/DiasGestion";
import { formatearDecimal } from "@/utils/formatosEstimacion";

export default function EquipoCard({
  equipo,
  cambiarPersonas,
}: {
  equipo: readonly FilaEquipoProyecto[];
  cambiarPersonas: (id: string, valor: number) => void;
}) {
  return (
    <section className="fases-costos-card">
      <header className="fases-costos-card__encabezado">
        <h2 id="dg-equipo">Equipo del proyecto</h2>
        <Link className="dg-enlace" to={getStepById("roles-costos").path}>
          Editar equipo <Icon name="arrow-right" size={14} />
        </Link>
      </header>
      <table className="dg-equipo" aria-labelledby="dg-equipo">
        <thead>
          <tr>
            <th scope="col">Rol</th>
            <th scope="col">Personas</th>
            <th scope="col">Capacidad</th>
          </tr>
        </thead>
        <tbody>
          {equipo.map(({ rol, personas, capacidadEfectiva }) => (
            <tr key={rol.id}>
              <th scope="row">{rol.nombre}</th>
              <td>
                <ControlPersonas
                  valor={personas}
                  nombreRol={rol.nombre}
                  min={MIN_PERSONAS_ROL}
                  max={MAX_PERSONAS_ROL}
                  onChange={(valor) => cambiarPersonas(rol.id, valor)}
                />
              </td>
              <td>{formatearDecimal(capacidadEfectiva)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
