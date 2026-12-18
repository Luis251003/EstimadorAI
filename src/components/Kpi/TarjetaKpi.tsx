import type { ReactNode } from "react";

export default function TarjetaKpi({
  etiqueta,
  valor,
  detalle,
  className,
  icono,
}: {
  etiqueta: string;
  valor: string | number;
  detalle?: string | undefined;
  className: string;
  icono?: ReactNode;
}) {
  return (
    <div className={className}>
      <div>
        <span>{etiqueta}</span>
        <strong>{valor}</strong>
        {detalle && <small>{detalle}</small>}
      </div>
      {icono}
    </div>
  );
}
