import type { CSSProperties } from "react";
import type { IconName } from "@/components/Icon/Icon";
export type VarianteEtiqueta =
  | "opcional"
  | "recomendado"
  | "todo-opcional"
  | "extraido"
  | "completa"
  | "faltan-campos"
  | "simple"
  | "promedio"
  | "complejo"
  | "ia"
  | "manual"
  | "fase"
  | "mayor-esfuerzo"
  | "experto"
  | "calculado";
type EtiquetaStyle = CSSProperties & {
  "--etiqueta-bg": string;
  "--etiqueta-border": string;
  "--etiqueta-color": string;
};
interface Variante {
  texto: string;
  icono?: IconName;
  estilo: EtiquetaStyle;
}
const neutra: EtiquetaStyle = {
  "--etiqueta-bg": "var(--bg)",
  "--etiqueta-border": "var(--border)",
  "--etiqueta-color": "var(--text-secondary)",
};
const advertencia: EtiquetaStyle = {
  "--etiqueta-bg": "var(--warning-soft)",
  "--etiqueta-border": "var(--warning-soft)",
  "--etiqueta-color": "var(--warning)",
};
const violeta: EtiquetaStyle = {
  "--etiqueta-bg": "var(--primary-soft)",
  "--etiqueta-border": "var(--primary-soft-border)",
  "--etiqueta-color": "var(--primary-strong)",
};
// Único mapa para textos, iconos y colores de todas las etiquetas.
export const etiquetaVariantes: Record<VarianteEtiqueta, Variante> = {
  opcional: { texto: "Opcional", estilo: neutra },
  recomendado: { texto: "Recomendado", estilo: advertencia },
  "todo-opcional": { texto: "Todo opcional", estilo: neutra },
  extraido: {
    texto: "Extraído del documento",
    estilo: {
      "--etiqueta-bg": "var(--primary-soft)",
      "--etiqueta-border": "var(--primary-soft-border)",
      "--etiqueta-color": "var(--primary-strong)",
    },
  },
  completa: {
    texto: "Completa",
    icono: "check",
    estilo: {
      "--etiqueta-bg": "var(--success-soft)",
      "--etiqueta-border": "var(--success-soft)",
      "--etiqueta-color": "var(--success)",
    },
  },
  "faltan-campos": {
    texto: "Faltan campos",
    icono: "alert",
    estilo: advertencia,
  },
  simple: { texto: "Simple", estilo: violeta },
  promedio: { texto: "Promedio", estilo: violeta },
  complejo: {
    texto: "Complejo",
    estilo: {
      "--etiqueta-bg": "var(--primary)",
      "--etiqueta-border": "var(--primary)",
      "--etiqueta-color": "var(--surface)",
    },
  },
  ia: { texto: "IA", estilo: violeta },
  "mayor-esfuerzo": {
    texto: "Mayor Esfuerzo",
    estilo: {
      ...violeta,
      "--etiqueta-color": "var(--primary)",
      "--etiqueta-border": "var(--primary)",
    },
  },
  experto: { texto: "Juicio de expertos", estilo: violeta },
  calculado: { texto: "Calculado", estilo: neutra },
  fase: {
    texto: "",
    estilo: { ...violeta, "--etiqueta-color": "var(--primary)" },
  },
  manual: { texto: "Manual", estilo: neutra },
};
