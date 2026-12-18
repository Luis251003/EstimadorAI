import { CATALOGO_ESTATICOS } from "@/config/estaticos";
import type {
  StaticCategory,
  DatosFactorEstatico,
  EstaticosRequest,
  Estaticos,
  StaticFactor,
} from "@/models/Factores/Estaticos";
import { parsearEstaticos } from "@/utils/factoresDirectosSchema";
import { formatearHoras } from "@/utils/formatosEstimacion";

export function catalogoEstaticos(): Estaticos {
  const equipo = CATALOGO_ESTATICOS;
  const categorias: StaticCategory[] = equipo.map(({ id, nombre }) => ({
    id,
    nombre,
    base: true,
  }));
  const factores: StaticFactor[] = equipo.flatMap((categoria) =>
    categoria.factores.map(([nombre, Desarrollo, Calidad, motivo], indice) => ({
      id: categoria.id + "-" + indice,
      categoriaId: categoria.id,
      nombre,
      horas: { Desarrollo, Calidad },
      comentario: motivo
        ? `${motivo} Desarrollo: ${formatearHoras(Desarrollo)} · Calidad: ${formatearHoras(Calidad)}.`
        : "",
      origen: motivo ? "IA" : "Catalogo",
    })),
  );
  return parsearEstaticos({ categorias, factores });
}

function crearFactor(
  categoriaId: string,
  datos: DatosFactorEstatico,
): StaticFactor {
  return { ...datos, id: crypto.randomUUID(), categoriaId, origen: "Manual" };
}

export function aplicarEstaticos(
  request: EstaticosRequest,
  actual: Estaticos,
): Estaticos {
  if (request.accion === "agregarCategoria") {
    const categoria = { id: request.id, nombre: request.nombre, base: false };
    return parsearEstaticos({
      categorias: [...actual.categorias, categoria],
      factores: [
        ...actual.factores,
        ...(request.factores ?? []).map((datos) =>
          crearFactor(categoria.id, datos),
        ),
      ],
    });
  }
  if (request.accion === "agregarFactor") {
    return parsearEstaticos({
      ...actual,
      factores: [
        ...actual.factores,
        crearFactor(request.categoriaId, request.datos),
      ],
    });
  }
  if (
    request.accion === "renombrarCategoria" ||
    request.accion === "eliminarCategoria"
  ) {
    const categoria = actual.categorias.find((item) => item.id === request.id);
    if (!categoria) throw new Error("La categoría ya no está disponible.");
    if (request.accion === "renombrarCategoria") {
      return parsearEstaticos({
        ...actual,
        categorias: actual.categorias.map((item) =>
          item.id === categoria.id ? { ...item, nombre: request.nombre } : item,
        ),
      });
    }
    if (categoria.base)
      throw new Error("Las categorías base no se pueden eliminar.");
    return parsearEstaticos({
      categorias: actual.categorias.filter((item) => item.id !== categoria.id),
      factores: actual.factores.filter(
        (item) => item.categoriaId !== categoria.id,
      ),
    });
  }
  if (!actual.factores.some((factor) => factor.id === request.id))
    throw new Error("El factor ya no está disponible.");
  const factores =
    request.accion === "editar"
      ? actual.factores.map((factor) =>
          factor.id === request.id
            ? {
                ...factor,
                nombre: request.datos.nombre,
                horas: request.datos.horas,
                comentario: request.datos.comentario,
              }
            : factor,
        )
      : actual.factores.filter((factor) => factor.id !== request.id);
  return parsearEstaticos({ ...actual, factores });
}
