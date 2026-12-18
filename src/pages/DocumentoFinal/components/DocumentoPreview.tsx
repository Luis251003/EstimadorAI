import Etiqueta from "@/components/Etiqueta/Etiqueta";
import { PROPUESTA } from "@/config/documentoFinal";
import type {
  DocumentoFinal,
  TablaDocumento,
} from "@/models/DocumentoFinal/DocumentoFinal";
import {
  formatearHoras,
  formatearPorcentajeRol,
} from "@/utils/formatosEstimacion";

function Tabla({ tabla }: { tabla: TablaDocumento }) {
  return (
    <div className="documento-preview__table-scroll">
      <table>
        <thead>
          <tr>
            {tabla.columnas.map((c) => (
              <th key={c} scope="col">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tabla.filas.map(({ valores, atenuada }, i) => (
            <tr key={i} className={atenuada ? "is-muted" : ""}>
              <th scope="row">{valores[0]}</th>
              {valores.slice(1).map((v, j) => (
                <td key={j}>{v}</td>
              ))}
            </tr>
          ))}
        </tbody>
        {tabla.pie && (
          <tfoot>
            <tr>
              <th scope="row">{tabla.pie[0]}</th>
              {tabla.pie.slice(1).map((v, i) => (
                <td key={i}>{v}</td>
              ))}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}

function Gantt({ modelo }: { modelo: DocumentoFinal }) {
  const semanas = modelo.meses.flat();
  if (!semanas.length) return null;
  return (
    <div
      className="documento-gantt"
      tabIndex={0}
      role="region"
      aria-label="Cronograma semanal"
    >
      <table>
        <thead>
          <tr>
            {modelo.meses.map((mes, i) => (
              <th scope="colgroup" colSpan={mes.length} key={i}>
                M{i + 1}
              </th>
            ))}
          </tr>
          <tr>
            {semanas.map((n) => (
              <th key={n} scope="col">
                S{n}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {modelo.fases.map((f) => (
            <tr key={f.id} aria-label={f.nombre}>
              {semanas.map((n) => {
                const etiqueta = `${f.nombre}, semana ${n}`;
                return (
                  <td key={n}>
                    {f.semanasActivas.includes(n) && (
                      <span
                        title={etiqueta}
                        aria-label={etiqueta}
                        role="img"
                        style={{
                          background: f.color,
                          color: f.textoClaro
                            ? "var(--surface)"
                            : "var(--text-primary)",
                        }}
                      >
                        {n}
                      </span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function DocumentoPreview({
  modelo,
}: {
  modelo: DocumentoFinal;
}) {
  return (
    <article
      className="documento-preview"
      aria-label="Vista previa del entregable ejecutivo"
    >
      <header className="documento-preview__header">
        <Etiqueta variante="extraido" className="documento-preview__badge">
          {PROPUESTA}
        </Etiqueta>
        <span>Vista Previa del Entregable Ejecutivo</span>
      </header>
      <div className="documento-preview__body">
        <h2>{modelo.cabecera.titulo}</h2>
        <p className="documento-preview__meta">{modelo.meta}</p>
        <hr />
        {modelo.secciones.map((s) => (
          <section className="documento-preview__section" key={s.id}>
            <h3>{s.titulo}</h3>
            {s.id === "resumen" && (
              <div className="documento-preview__disciplinas">
                {modelo.disciplinas.map((d) => (
                  <div key={d.id}>
                    <span>{d.nombre}</span>
                    <strong>{formatearHoras(d.horas)}</strong>
                    <small>{formatearPorcentajeRol(d.porcentaje, true)}</small>
                  </div>
                ))}
              </div>
            )}
            {s.tabla && <Tabla tabla={s.tabla} />}
            {s.id === "cronograma" && <Gantt modelo={modelo} />}
            {!!s.texto.length && (
              <div className="documento-preview__supuestos">
                {s.texto.map((t, i) => (
                  <p key={i}>{t}</p>
                ))}
              </div>
            )}
          </section>
        ))}
        {!modelo.secciones.length && (
          <p className="documento-preview__vacio">
            No hay secciones seleccionadas.
          </p>
        )}
      </div>
    </article>
  );
}
