import Button from "@/components/Button/Button";
import Drawer from "@/components/Drawer/Drawer";
import Etiqueta from "@/components/Etiqueta/Etiqueta";
import { FASES } from "@/config/fasesCostos";
import type { FilaHorasRolFase } from "@/utils/calculoFasesHoras";
import { formatearHoras, formatearPorcentajeRol } from "@/utils/formatosEstimacion";

export default function DetalleRolDrawer({
  fila,
  onClose,
}: {
  fila: FilaHorasRolFase;
  onClose: () => void;
}) {
  const pendiente = fila.horasRol === null;
  return (
    <Drawer
      className="fases-costos-detalle"
      title={<>{fila.rol.nombre}{fila.rol.esIA && <Etiqueta variante="ia"/>}</>}
      description={`Disciplina: ${fila.rol.disciplina === "ito" ? "Soporte ITO" : fila.rol.disciplina}`}
      closeLabel="Cerrar detalle"
      onClose={onClose}
      footer={<Button variant="primary" onClick={onClose}>Cerrar</Button>}
    >
      <section className="fases-costos-detalle__seccion">
        <h3>Distribución por fase</h3>
        <dl className="fases-costos-detalle__lista">
          {FASES.map(fase => (
            <div key={fase.id}>
              <dt>{fase.nombre}</dt>
              <dd>{pendiente
                ? "Pendiente"
                : `${formatearHoras(fila.horas[fase.id])} · ${formatearPorcentajeRol(fila.porcentajes[fase.id] ?? 0)}`}
              </dd>
            </div>
          ))}
        </dl>
      </section>
      {(fila.estaticos.cab > 0 || fila.estaticos.pir > 0) && (
        <section className="fases-costos-detalle__seccion">
          <h3>Factores estáticos</h3>
          <dl className="fases-costos-detalle__lista">
            <div><dt>Implementación</dt><dd>{pendiente ? "Pendiente" : formatearHoras(fila.estaticos.cab)}</dd></div>
            <div><dt>PIR y cierre</dt><dd>{pendiente ? "Pendiente" : formatearHoras(fila.estaticos.pir)}</dd></div>
          </dl>
        </section>
      )}
    </Drawer>
  );
}
