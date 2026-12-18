import type { ReactNode } from "react";
import "@/components/TablaHoras/TablaHoras.css";

export default function TablaHoras({
  tituloId,
  className,
  children,
}: {
  tituloId: string;
  className: string;
  children: ReactNode;
}) {
  return (
    <div
      className="tabla-horas-scroll"
      role="region"
      aria-labelledby={tituloId}
      tabIndex={0}
    >
      <table className={"tabla-horas " + className} aria-labelledby={tituloId}>
        {children}
      </table>
    </div>
  );
}
