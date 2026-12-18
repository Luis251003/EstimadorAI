import Button from "@/components/Button/Button";
import Drawer from "@/components/Drawer/Drawer";
import type { FilaEquipoProyecto } from "@/models/DiasGestion/DiasGestion";
import type { PhaseSchedule } from "@/models/Cronograma/Cronograma";
import { formatearFtes, formatearInicioFin } from "@/utils/cronogramaFormatos";
import { cronogramaService } from "@/services/cronogramaService";
import { formatPEN, formatearHoras } from "@/utils/formatosEstimacion";

export default function FaseDetalleDrawer({
  fila,
  equipo,
  jornada,
  onClose,
}: {
  fila: PhaseSchedule;
  equipo: FilaEquipoProyecto[];
  jornada: number;
  onClose: () => void;
}) {
  const rango = fila.primera
    ? `Semanas S${fila.primera} – S${fila.ultima}`
    : "Sin semanas activas";
  const recomendacion = cronogramaService.recomendarCapacidad(
    fila,
    equipo,
    jornada,
  );
  return (
    <Drawer
      title={fila.nombre}
      description={`Duración: ${formatearInicioFin(fila.dias)} días hábiles (${formatearInicioFin(fila.semanas)} semanas) · ${rango}`}
      closeLabel={`Cerrar detalle de ${fila.nombre}`}
      className="cronograma-detalle-drawer"
      onClose={onClose}
      footer={
        <Button variant="primary" onClick={onClose}>
          Cerrar
        </Button>
      }
    >
      <section className="cronograma-drawer__seccion">
        <h3>RESUMEN TEMPORAL</h3>
        <dl className="cronograma-drawer__lista">
          <div>
            <dt>Inicio / Fin</dt>
            <dd>
              Inicio: Semana {formatearInicioFin(fila.inicio)} · Fin: Semana{" "}
              {formatearInicioFin(fila.fin)}
            </dd>
          </div>
          <div>
            <dt>Esfuerzo total de la fase</dt>
            <dd>{formatearHoras(fila.horas)}</dd>
          </div>
          <div>
            <dt>Presupuesto de la fase</dt>
            <dd>{formatPEN(fila.costo)}</dd>
          </div>
        </dl>
      </section>
      <section className="cronograma-drawer__seccion">
        <h3>RECOMENDACIÓN DE CAPACIDAD (IA)</h3>
        <div className="cronograma-drawer__recomendacion">{recomendacion}</div>
      </section>
      <section className="cronograma-drawer__seccion">
        <h3>FTES REQUERIDOS POR PERFIL</h3>
        <dl className="cronograma-drawer__lista cronograma-drawer__lista--ftes">
          {fila.perfiles.map((item) => (
            <div key={item.rol.id}>
              <dt>{item.rol.nombre}</dt>
              <dd>
                {formatearFtes(item.ftes)} ({formatearHoras(item.horas)})
              </dd>
            </div>
          ))}
          <div className="cronograma-drawer__total">
            <dt>Total Equipo en Fase</dt>
            <dd>{formatearFtes(fila.ftes)}</dd>
          </div>
        </dl>
      </section>
    </Drawer>
  );
}
