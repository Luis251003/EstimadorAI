import { MAX_NOMBRE_ESTATICO } from "@/config/estaticos";
import { ETAPAS_ITO } from "@/config/soporteIto";
import type {
  Estaticos,
  StaticCategory,
  StaticFactor,
} from "@/models/Factores/Estaticos/Estaticos";
import type { ItoProfile } from "@/models/Factores/SoporteITO/SoporteIto";
import { especialidadIto } from "@/utils/calculoSoporteIto";
import { isRecord } from "@/utils/isRecord";
import { porFase } from "@/utils/porFase";

export const ERROR_CATEGORIA_DUPLICADA =
  "Ya existe una categoría con este nombre";
const invalido = () =>
  new Error("Los datos de factores o perfiles tienen un formato inválido.");
export const claveNombreEstatico = (valor: string) =>
  valor.trim().toLocaleLowerCase("es");
export const nombreEstaticoValido = (valor: string) =>
  valor.trim().length > 0 && valor.trim().length <= MAX_NOMBRE_ESTATICO;

function texto(valor: unknown): string {
  if (typeof valor !== "string" || !nombreEstaticoValido(valor))
    throw invalido();
  return valor.trim();
}

// El lector conserva la precisión de los borradores anteriores.
function leerHoras(valor: unknown): number {
  if (typeof valor !== "number" || !Number.isFinite(valor) || valor < 0)
    throw invalido();
  return valor;
}

function unicos<T extends { id: string }>(filas: T[]) {
  if (new Set(filas.map((fila) => fila.id)).size !== filas.length)
    throw invalido();
  return filas;
}

export function parsearEstaticos(valor: unknown): Estaticos {
  if (
    !isRecord(valor) ||
    !Array.isArray(valor.categorias) ||
    !Array.isArray(valor.factores)
  )
    throw invalido();
  const categorias = unicos(
    valor.categorias.map((item: unknown): StaticCategory => {
      if (!isRecord(item) || typeof item.base !== "boolean") throw invalido();
      return {
        id: texto(item.id),
        nombre: texto(item.nombre),
        base: item.base,
      };
    }),
  );
  if (
    new Set(categorias.map((item) => claveNombreEstatico(item.nombre))).size !==
    categorias.length
  ) {
    throw new Error(ERROR_CATEGORIA_DUPLICADA);
  }
  const factores = unicos(
    valor.factores.map((item: unknown): StaticFactor => {
      if (
        !isRecord(item) ||
        !isRecord(item.horas) ||
        typeof item.comentario !== "string" ||
        (item.origen !== "Manual" &&
          item.origen !== "Catalogo" &&
          item.origen !== "IA")
      )
        throw invalido();
      const categoriaId = texto(item.categoriaId);
      if (!categorias.some((categoria) => categoria.id === categoriaId))
        throw invalido();
      return {
        id: texto(item.id),
        nombre: texto(item.nombre),
        comentario: item.comentario,
        categoriaId,
        origen: item.origen,
        horas: {
          Desarrollo: leerHoras(item.horas.Desarrollo),
          Calidad: leerHoras(item.horas.Calidad),
        },
      };
    }),
  );
  return { categorias, factores };
}

export function parsearSoporteIto(valor: unknown): ItoProfile[] {
  if (!Array.isArray(valor)) throw invalido();
  return unicos(
    valor.map((item: unknown): ItoProfile => {
      if (
        !isRecord(item) ||
        typeof item.esIA !== "boolean" ||
        typeof item.comentario !== "string"
      )
        throw invalido();
      const horas = item.horas;
      if (!isRecord(horas)) throw invalido();
      return {
        id: texto(item.id),
        especialidad: texto(especialidadIto(texto(item.especialidad))),
        comentario: item.comentario,
        esIA: item.esIA,
        horas: porFase((id) => leerHoras(horas[id])),
      };
    }),
  );
}

function migrarCategorias(valor: unknown) {
  if (
    !isRecord(valor) ||
    !Array.isArray(valor.categorias) ||
    !Array.isArray(valor.factores)
  )
    throw invalido();
  const categorias: unknown[] = [],
    factores: unknown[] = [],
    perfiles: unknown[] = [];
  const tipos = new Map<string, "equipo" | "etapas">();
  for (const categoria of valor.categorias as unknown[]) {
    if (
      !isRecord(categoria) ||
      (categoria.estructura !== "equipo" && categoria.estructura !== "etapas")
    )
      throw invalido();
    const id = texto(categoria.id);
    if (tipos.has(id)) throw invalido();
    tipos.set(id, categoria.estructura);
    if (categoria.estructura === "equipo") categorias.push(categoria);
  }
  for (const factor of valor.factores as unknown[]) {
    if (!isRecord(factor) || !isRecord(factor.horas)) throw invalido();
    const tipo = tipos.get(texto(factor.categoriaId));
    if (!tipo || tipo !== factor.horas.estructura) throw invalido();
    if (tipo === "equipo") {
      factores.push(factor);
      continue;
    }
    const etapas = factor.horas.etapas;
    if (!isRecord(etapas)) throw invalido();
    perfiles.push({
      id: factor.id,
      especialidad: factor.nombre,
      comentario: factor.comentario,
      esIA: factor.origen === "IA",
      horas: Object.fromEntries(
        ETAPAS_ITO.map(({ id, nombre }) => [id, etapas[id] ?? etapas[nombre]]),
      ),
    });
  }
  return {
    estaticos: { categorias, factores },
    soporteIto: perfiles,
    iniciado: tipos.size > 0,
  };
}

export function leerFactoresDirectos(valor: Record<string, unknown>) {
  for (const campo of [
    "estaticosInicializados",
    "soporteItoInicializado",
    "estaticosItoInicializado",
  ]) {
    if (valor[campo] !== undefined && typeof valor[campo] !== "boolean")
      throw invalido();
  }
  const legado =
    valor.estaticosIto === undefined
      ? null
      : migrarCategorias(valor.estaticosIto);
  const iniciado = legado?.iniciado || valor.estaticosItoInicializado === true;
  const estaticos = parsearEstaticos(
    valor.estaticos ?? legado?.estaticos ?? { categorias: [], factores: [] },
  );
  const soporteIto = parsearSoporteIto(
    valor.soporteIto ?? legado?.soporteIto ?? [],
  );
  return {
    estaticos,
    soporteIto,
    estaticosInicializados:
      valor.estaticosInicializados === true ||
      estaticos.categorias.length > 0 ||
      iniciado,
    soporteItoInicializado:
      valor.soporteItoInicializado === true ||
      soporteIto.length > 0 ||
      iniciado,
  };
}
