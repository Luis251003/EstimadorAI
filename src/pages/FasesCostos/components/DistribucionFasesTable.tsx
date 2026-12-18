import Etiqueta from "@/components/Etiqueta/Etiqueta";
import { FASES } from "@/config/fasesCostos";
import type { FaseId } from "@/models/FasesCostos/FasesCostos";
import type { RolPerfil } from "@/models/RolesCostos/RolesCostos";
import { formatearHoras, formatearPorcentajeRol } from "@/utils/formatosEstimacion";

import type { FilaHorasRolFase } from "@/utils/calculoFasesHoras";

export default function DistribucionFasesTable({
  filas,
  onCambiarPorcentaje,
}: {
  filas: readonly FilaHorasRolFase[];
  onCambiarPorcentaje: (rol: RolPerfil, fase: FaseId, valor: number) => void;
}) {
  const disciplinas = [
    { id: "gestion", nombre: "Gestión" },
    { id: "desarrollo", nombre: "Desarrollo" },
    { id: "calidad", nombre: "Calidad" },
    { id: "ito", nombre: "Infraestructura (ITO)" },
  ] as const;
  return (
    <section className="fases-costos-card">
      <header className="fases-costos-card__encabezado">
        <h2>Distribución por fase (%)</h2>
      </header>
      <div className="fases-costos-tabla-scroll">
        <table className="fases-distribucion-tabla">
          <thead>
            <tr>
              <th scope="col">Rol</th>
              <th scope="col">Horas del rol</th>
              {FASES.map(fase => <th scope="col" key={fase.id}>{fase.distribucion}</th>)}
              <th scope="col">Total</th>
            </tr>
          </thead>
          {disciplinas.map(grupo => {
            const filasGrupo = filas.filter(fila => fila.rol.disciplina === grupo.id);
            if (!filasGrupo.length) return null;
            return (
              <tbody key={grupo.id}>
                {filasGrupo.map(fila => (
                  <tr key={fila.rol.id}>
                    <th scope="row">
                      <span className="fases-distribucion-tabla__rol">
                        {fila.rol.nombre}
                        {fila.rol.esIA && <Etiqueta variante="ia"/>}
                      </span>
                    </th>
                    <td>{fila.horasRol === null
                      ? <span className="fases-distribucion-tabla__pendiente">Pendiente</span>
                      : formatearHoras(fila.horasRol)}</td>
                    {FASES.map(fase => (
                      <td key={fase.id}>
                        {fila.horasRol === null ? (
                          <span className="fases-distribucion-tabla__gestion">Se calcula con los días por fase</span>
                        ) : fila.editable ? (
                          <span className="fases-distribucion-tabla__input">
                            <input
                              type="number"
                              min={0}
                              max={100}
                              step="0.1"
                              aria-label={`Porcentaje de ${fila.rol.nombre} en ${fase.distribucion}`}
                              value={fila.porcentajes[fase.id] ?? 0}
                              onChange={event => void onCambiarPorcentaje(fila.rol, fase.id, Number(event.currentTarget.value))}
                            />
                            <span>%</span>
                          </span>
                        ) : (
                          <span className="fases-distribucion-tabla__readonly">
                            {formatearPorcentajeRol(fila.porcentajes[fase.id] ?? 0)}
                          </span>
                        )}
                      </td>
                    ))}
                    <td>
                      {fila.horasRol === null || fila.horasRol === 0 ? (
                        <span className="fases-distribucion-tabla__pendiente">—</span>
                      ) : (
                        <span className={`fases-distribucion-tabla__badge ${fila.valida ? "is-success" : "is-danger"}`}>
                          {fila.suma === null ? "—" : `${fila.suma.toFixed(1)} %`}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            );
          })}
        </table>
      </div>
    </section>
  );
}
