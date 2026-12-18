import { DISCIPLINAS_RESUMEN, ORDEN_COLUMNAS } from "@/config/resumen";
import type { Disciplina } from "@/models/RolesCostos/RolesCostos";

export const ETIQUETA_DISCIPLINA: Record<Disciplina, string> = {
  gestion: DISCIPLINAS_RESUMEN.gestion.nombre,
  desarrollo: DISCIPLINAS_RESUMEN.desarrollo.nombre,
  calidad: DISCIPLINAS_RESUMEN.calidad.nombre,
  ito: DISCIPLINAS_RESUMEN.ito.nombre,
};

export const DISCIPLINAS = ORDEN_COLUMNAS.map((id) => ({
  id,
  etiqueta: ETIQUETA_DISCIPLINA[id],
}));
export const ETIQUETA_DISCIPLINA_TABLA: Record<Disciplina, string> = {
  ...ETIQUETA_DISCIPLINA,
  ito: "Soporte",
};
export const TOLERANCIA_DISTRIBUCION = 1e-9;
