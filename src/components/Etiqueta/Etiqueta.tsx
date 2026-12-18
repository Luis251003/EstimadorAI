import type { ReactNode } from "react";
import Icon from "@/components/Icon/Icon";
import {
  etiquetaVariantes,
  type VarianteEtiqueta,
} from "@/components/Etiqueta/etiquetaVariantes";
import "@/components/Etiqueta/Etiqueta.css";
export type { VarianteEtiqueta } from "@/components/Etiqueta/etiquetaVariantes";
export default function Etiqueta({
  variante,
  children,
  className = "",
}: {
  variante: VarianteEtiqueta;
  children?: ReactNode;
  className?: string;
}) {
  const config = etiquetaVariantes[variante];
  return (
    <span className={"etiqueta " + className} style={config.estilo}>
      {config.icono && <Icon name={config.icono} size={12} />}
      <span>{children ?? config.texto}</span>
    </span>
  );
}
