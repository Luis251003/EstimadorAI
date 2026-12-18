import Icon from "@/components/Icon/Icon";
import SegmentedControl from "@/components/SegmentedControl/SegmentedControl";
import type { FaseId } from "@/models/FasesCostos/FasesCostos";
import type {
  PhaseSchedule,
  HorizonteCronograma,
  CronogramaTotals,
} from "@/models/Cronograma/Cronograma";
import { HORIZONTES, SUBTITULO_PLAN } from "@/config/cronograma";
import GanttGrid from "@/pages/Cronograma/components/GanttGrid";
import {
  formatearFtes,
  formatearDiasCronograma,
  formatearInicioFin,
  formatearSemanasCronograma,
} from "@/utils/cronogramaFormatos";

export default function PlanificacionTemporalCard({
  filas,
  totals,
  horizonte,
  onHorizonte,
  faseDrawer,
  tipoDrawer,
  onDetalle,
  onConfigurar,
}: {
  filas: readonly PhaseSchedule[];
  totals: CronogramaTotals;
  horizonte: HorizonteCronograma;
  onHorizonte: (horizonte: HorizonteCronograma) => void;
  faseDrawer: string | null;
  tipoDrawer: "detalle" | "configurar" | null;
  onDetalle: (faseId: FaseId) => void;
  onConfigurar: (faseId: FaseId) => void;
}) {
  return (
    <section className="cronograma-card">
      <header className="cronograma-card__header">
        <div>
          <h2>Planificación Temporal por Fase</h2>
          <p>{SUBTITULO_PLAN}</p>
        </div>
        <SegmentedControl
          label="Horizonte del cronograma"
          value={horizonte}
          onChange={onHorizonte}
          options={HORIZONTES}
        />
      </header>
      <div className="cronograma-plan-scroll">
        <div className="cronograma-plan">
          <table className="cronograma-plan__tabla">
            <thead>
              <tr>
                <th scope="col">Fase</th>
                <th scope="col">Días</th>
                <th scope="col">Sem.</th>
                <th scope="col">Inicio</th>
                <th scope="col">Fin</th>
                <th scope="col">FTEs</th>
                <th scope="col">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filas.map((fila) => {
                const abierta = faseDrawer === fila.id;
                return (
                  <tr key={fila.id}>
                    <th scope="row">
                      <span
                        className={
                          abierta
                            ? "cronograma-fase cronograma-fase--activa"
                            : "cronograma-fase"
                        }
                      >
                        <span
                          className="cronograma-fase__punto"
                          style={{ background: fila.color }}
                        />
                        {fila.nombre}
                      </span>
                    </th>
                    <td>{formatearDiasCronograma(fila.dias)}</td>
                    <td>{formatearInicioFin(fila.semanas)}</td>
                    <td>{formatearInicioFin(fila.inicio)}</td>
                    <td>{formatearInicioFin(fila.fin)}</td>
                    <td className={fila.esPico ? "is-primary" : ""}>
                      {formatearFtes(fila.ftes, false)}
                    </td>
                    <td>
                      <div className="cronograma-acciones">
                        <button
                          type="button"
                          className={
                            abierta && tipoDrawer === "detalle"
                              ? "is-active"
                              : ""
                          }
                          aria-label={`Ver detalle de ${fila.nombre}`}
                          onClick={() => onDetalle(fila.id)}
                        >
                          <Icon name="eye" size={15} />
                        </button>
                        <button
                          type="button"
                          className={
                            abierta && tipoDrawer === "configurar"
                              ? "is-active"
                              : ""
                          }
                          aria-label={`Configurar ${fila.nombre}`}
                          onClick={() => onConfigurar(fila.id)}
                        >
                          <Icon name="edit" size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row">TOTAL PROYECTO</th>
                <td>{formatearInicioFin(totals.duracionDias)} d</td>
                <td>{formatearSemanasCronograma(totals.horizonteSemanas)}</td>
                <td>S{formatearInicioFin(totals.inicio)}</td>
                <td>S{formatearInicioFin(totals.fin)}</td>
                <td colSpan={2} className="is-primary">
                  {formatearFtes(totals.ftePromedio, false)}{" "}
                  <small>prom.</small>
                </td>
              </tr>
            </tfoot>
          </table>
          <GanttGrid filas={filas} horizonte={horizonte} />
        </div>
      </div>
    </section>
  );
}
