import { HORIZONTES, SEMANAS_POR_MES } from "@/config/cronograma";
import type {
  HorizonteCronograma,
  PhaseSchedule,
} from "@/models/Cronograma/Cronograma";
import { semanasActivas } from "@/utils/cronograma";

export default function GanttGrid({
  filas,
  horizonte,
}: {
  filas: readonly PhaseSchedule[];
  horizonte: HorizonteCronograma;
}) {
  const meses = HORIZONTES.find((h) => h.value === horizonte)!.meses;
  const semanas = meses * SEMANAS_POR_MES;
  const columnas = {
    minWidth: semanas * 24,
    gridTemplateColumns: `repeat(${semanas}, 1fr)`,
  };
  return (
    <div className="cronograma-gantt">
      <div
        className="cronograma-gantt__meses"
        style={columnas}
        aria-hidden="true"
      >
        {Array.from({ length: meses }, (_, i) => (
          <span key={i} style={{ gridColumn: `span ${SEMANAS_POR_MES}` }}>
            M{i + 1}
          </span>
        ))}
      </div>
      <div
        className="cronograma-gantt__semanas"
        style={columnas}
        aria-hidden="true"
      >
        {Array.from({ length: semanas }, (_, i) => (
          <span key={i}>S{i + 1}</span>
        ))}
      </div>
      {filas.map((fila) => {
        const rango = fila.primera
          ? `semanas ${fila.primera} a ${fila.ultima}`
          : "sin semanas activas";
        const continua = fila.dias > 0 && fila.fin > semanas + 1;
        return (
          <div
            key={fila.id}
            data-fase={fila.id}
            className="cronograma-gantt__fila"
            role="img"
            aria-label={`${fila.nombre}: ${rango}`}
            style={columnas}
          >
            {semanasActivas(fila, semanas).map((semana) => (
              <span
                key={semana}
                className="cronograma-gantt__chip"
                style={{ gridColumn: semana, background: fila.color }}
              >
                {semana}
              </span>
            ))}
            {continua && (
              <span
                className="cronograma-gantt__flecha"
                style={{ color: fila.color }}
              >
                ➜
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
