import type { ReactNode } from "react";

export default function CalculoResumenFactor({
  datos = [],
  total,
  horas,
  leyenda,
}: {
  datos?: readonly (readonly [string, string])[];
  total: string;
  horas: string;
  leyenda?: ReactNode;
}) {
  return (
    <div className="factor-calculo factor-calculo--resumen" aria-live="polite">
      <dl>
        {datos.map(([nombre, valor]) => (
          <div key={nombre}>
            <dt>{nombre}</dt>
            <dd>{valor}</dd>
          </div>
        ))}
        <div
          className={
            datos.length ? "factor-calculo__total" : "factor-calculo__unico"
          }
        >
          <dt>{total}</dt>
          <dd>{horas}</dd>
        </div>
      </dl>
      {leyenda && <p>{leyenda}</p>}
    </div>
  );
}
