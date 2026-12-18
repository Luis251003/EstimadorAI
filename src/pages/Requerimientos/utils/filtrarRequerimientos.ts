import type { Requerimiento,Complejidad } from "@/models/Requerimientos/Requerimiento";

export interface FiltrosRequerimientos {
  busqueda: string;
  complejidadCodigo: Complejidad[];
  complejidadRequerimiento: Complejidad[];
}
export const crearFiltrosVacios = (): FiltrosRequerimientos => ({
  busqueda: "",
  complejidadCodigo: [],
  complejidadRequerimiento: [],
});
function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase("es")
    .trim();
}
/** Los filtros sólo seleccionan filas; nunca sustituyen la colección usada para los totales. */
export function filtrarRequerimientos(
  requerimientos: readonly Requerimiento[],
  filtros: FiltrosRequerimientos,
): Requerimiento[] {
  const busqueda = normalizar(filtros.busqueda);
  return requerimientos.filter(
    (requerimiento) =>
      (!busqueda ||
        normalizar(requerimiento.codigo).includes(busqueda) ||
        normalizar(requerimiento.nombre).includes(busqueda)) &&
      (!filtros.complejidadCodigo.length ||
        filtros.complejidadCodigo.includes(requerimiento.complejidadCodigo)) &&
      (!filtros.complejidadRequerimiento.length ||
        filtros.complejidadRequerimiento.includes(
          requerimiento.complejidadRequerimiento,
        )),
  );
}
