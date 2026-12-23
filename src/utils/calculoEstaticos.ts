import type {
  Estaticos,
  DatosFactorEstatico,
} from "@/models/Factores/Estaticos/Estaticos";

export function totalFactorEstatico({
  Desarrollo,
  Calidad,
}: DatosFactorEstatico["horas"]) {
  return {
    desarrollo: Desarrollo,
    calidad: Calidad,
    total: Desarrollo + Calidad,
  };
}

export type TotalesHorasEstaticas = ReturnType<typeof totalFactorEstatico>;

function sumar(filas: readonly TotalesHorasEstaticas[]) {
  return totalFactorEstatico({
    Desarrollo: filas.reduce((suma, fila) => suma + fila.desarrollo, 0),
    Calidad: filas.reduce((suma, fila) => suma + fila.calidad, 0),
  });
}

export function calcularEstaticos({ categorias, factores }: Estaticos) {
  const filas = new Map(
    factores.map((factor) => [factor.id, totalFactorEstatico(factor.horas)]),
  );
  const grupos = new Map(
    categorias.map(({ id }) => [
      id,
      sumar(
        factores
          .filter((factor) => factor.categoriaId === id)
          .map((factor) => filas.get(factor.id)!),
      ),
    ]),
  );
  return { filas, grupos, ...sumar([...grupos.values()]) };
}
