import ChipComplejidad from "@/components/ChipComplejidad/ChipComplejidad";
import type { Requerimiento } from "@/models/Requerimientos/Requerimiento";
import CalculoRequerimiento from "@/pages/Requerimientos/components/CalculoRequerimiento";

export default function DetalleRequerimiento({
  requerimiento,
}: {
  requerimiento: Requerimiento;
}) {
  return (
    <div className="req-detalle">
      <section className="req-panel-section">
        <h3>Identificación</h3>
        <dl className="req-detalle__datos">
          <div>
            <dt>Nombre</dt>
            <dd className="req-detalle__nombre">{requerimiento.nombre}</dd>
          </div>
          <div>
            <dt>Descripción</dt>
            <dd>{requerimiento.descripcion}</dd>
          </div>
        </dl>
      </section>
      <section className="req-panel-section">
        <h3>Clasificación</h3>
        <dl className="req-detalle__datos req-detalle__clasificacion">
          <div>
            <dt>Compl. código</dt>
            <dd>
              <ChipComplejidad complejidad={requerimiento.complejidadCodigo} />
            </dd>
          </div>
          <div>
            <dt>Compl. requerim.</dt>
            <dd>
              <ChipComplejidad
                complejidad={requerimiento.complejidadRequerimiento}
              />
            </dd>
          </div>
          <div>
            <dt>Usabilidad</dt>
            <dd>{requerimiento.usabilidad}</dd>
          </div>
        </dl>
      </section>
      <section className="req-panel-section">
        <h3>Contexto técnico</h3>
        <dl className="req-detalle__datos req-detalle__contexto">
          <div>
            <dt>Lenguaje de programación</dt>
            <dd>{requerimiento.lenguaje}</dd>
          </div>
          <div>
            <dt>Plataforma</dt>
            <dd>{requerimiento.plataforma}</dd>
          </div>
        </dl>
      </section>
      <section className="req-panel-section">
        <h3>Notas</h3>
        <dl className="req-detalle__datos">
          <div>
            <dt>Comentario</dt>
            <dd>{requerimiento.comentario ?? "—"}</dd>
          </div>
        </dl>
      </section>
      <CalculoRequerimiento medidas={requerimiento} detalle />
    </div>
  );
}