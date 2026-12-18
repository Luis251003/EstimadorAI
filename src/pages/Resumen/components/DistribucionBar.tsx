import { useId } from "react";
import { DISCIPLINAS_RESUMEN, ORDEN_DISTRIBUCION } from "@/config/resumen";
import type { HorasResumen } from "@/models/Resumen/ResumenEstimacion";
import { formatearDecimal } from "@/utils/formatosEstimacion";

export default function DistribucionBar({
  porcentajes,
}: {
  porcentajes: HorasResumen;
}) {
  const tituloId = useId();
  const partes = ORDEN_DISTRIBUCION.map((id) => ({
    id,
    nombre: DISCIPLINAS_RESUMEN[id].nombre,
    valor: porcentajes[id],
    porcentaje: formatearDecimal(porcentajes[id], "%"),
  }));
  const etiqueta = partes
    .map(({ nombre, porcentaje }) => nombre + " " + porcentaje)
    .join(", ");

  return (
    <section
      className="resumen-tarjeta resumen-distribucion"
      aria-labelledby={tituloId}
    >
      <h2 id={tituloId}>Distribución porcentual del esfuerzo total</h2>
      <div
        className="resumen-distribucion__barra"
        role="img"
        aria-label={etiqueta}
      >
        {partes.map(
          ({ id, valor }) =>
            valor !== null &&
            valor > 0 && (
              <span
                key={id}
                className={"resumen-color--" + id}
                style={{ width: valor + "%" }}
              />
            ),
        )}
      </div>
      <ul className="resumen-distribucion__leyenda" aria-hidden="true">
        {partes.map(({ id, nombre, porcentaje }) => (
          <li key={id}>
            <span
              className={"resumen-distribucion__punto resumen-color--" + id}
            />
            {nombre} <strong>{porcentaje}</strong>
          </li>
        ))}
      </ul>
    </section>
  );
}
