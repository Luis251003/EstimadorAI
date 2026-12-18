import { VISTAS_FASES } from "@/config/fasesCostos";
import Button from "@/components/Button/Button";
import Etiqueta from "@/components/Etiqueta/Etiqueta";
import { FASES } from "@/config/fasesCostos";
import type { FaseId } from "@/models/FasesCostos/FasesCostos";
import type { FilaHorasRolFase } from "@/utils/calculoFasesHoras";
import { formatearHoras } from "@/utils/formatosEstimacion";

export default function HorasPorFaseTable({
  filas,
  totalPorFase,
  totalHoras,
  onDetalle,
}: {
  filas: readonly FilaHorasRolFase[];
  totalPorFase: Record<FaseId, number>;
  totalHoras: number;
  onDetalle: (id: string) => void;
}) {
  return (
    <section className="fases-costos-card">
      <header className="fases-costos-card__encabezado">
        <div>
          <h2>Distribución de Horas y Presupuesto por Fase</h2>
          <p>{VISTAS_FASES.horas.subtitulo}</p>
        </div>
      </header>
      <div className="fases-costos-tabla-scroll">
        <table className="tabla-horas fases-costos-tabla">
          <thead>
            <tr>
              <th scope="col">Rol / Perfil</th>
              <th scope="col">Horas por rol</th>
              {FASES.map(fase => <th scope="col" key={fase.id}>{fase.columna}</th>)}
              <th scope="col">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filas.map(fila => (
              <tr key={fila.rol.id}>
                <th scope="row">
                  <span className="fases-costos-tabla__rol">
                    {fila.rol.nombre}
                    {fila.rol.esIA && <Etiqueta variante="ia"/>}
                  </span>
                </th>
                <td className="fases-costos-tabla__total">
                  {fila.horasRol === null
                    ? <span className="fases-costos-tabla__pendiente">Pendiente</span>
                    : formatearHoras(fila.horasRol)}
                </td>
                {FASES.map(fase => (
                  <td key={fase.id} className={(fila.horas[fase.id] ?? 0) === 0 ? "fases-costos-tabla__cero" : ""}>
                    {fila.horasRol === null
                      ? <span className="fases-costos-tabla__pendiente">Pendiente</span>
                      : formatearHoras(fila.horas[fase.id] ?? 0)}
                  </td>
                ))}
                <td>
                  <Button
                    variant="ghost"
                    aria-label={`Ver detalle de ${fila.rol.nombre}`}
                    title={`Ver detalle de ${fila.rol.nombre}`}
                    onClick={() => onDetalle(fila.rol.id)}
                    icon="eye"
                  />
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Total Horas por Fase</th>
              <td className="fases-costos-tabla__total">{formatearHoras(totalHoras)}</td>
              {FASES.map(fase => <td key={fase.id}>{formatearHoras(totalPorFase[fase.id] ?? 0)}</td>)}
              <td/>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}
