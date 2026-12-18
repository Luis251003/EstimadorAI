export default function RolCalculo({
  filas,
  enVivo = false,
  valorPrincipal,
  detalleSecundario,
}: {
  filas: readonly (readonly [etiqueta: string, valor: string])[];
  enVivo?: boolean;
  valorPrincipal?: string;
  detalleSecundario?: string | undefined;
}) {
  if (enVivo) {
    return (
      <div
        className="roles-drawer__calculo roles-drawer__calculo--vivo"
        aria-live="polite"
      >
        <strong>{valorPrincipal ?? "0.0 h"}</strong>
        {detalleSecundario && <small>{detalleSecundario}</small>}
      </div>
    );
  }
  return (
    <div
      className="roles-drawer__calculo"
      aria-live={enVivo ? "polite" : undefined}
    >
      <dl className="roles-drawer__datos">
        {filas.map(([etiqueta, valor]) => (
          <div key={etiqueta}>
            <dt>{etiqueta}</dt>
            <dd>{valor}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
