import type {
  DatosAnalisisResponseDTO,
  NecesidadFuncional,
} from "@/models/Analisis/DatosAnalisisResponseDTO";
import type { ExtraccionResponse } from "@/models/Analisis/ExtraccionResponse";
import {
  camposObligatoriosPendientes,
  contarCamposAnalisis,
  contarCamposCompletos,
  necesidadCompleta,
} from "@/utils/analisisValidation";

function normalizarEtiqueta(valor: string): string {
  return valor
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/^\s*(?:\d+(?:\.\d+)*[.)-]?|[a-z][.)])\s+/, "")
    .replace(/[/:|_–—-]+/g, " ")
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

const camposTexto = [
  "nombre",
  "descripcion",
  "objetivo",
  "problema",
  "alcance",
  "lenguaje",
  "observaciones",
] as const;
const camposLista = [
  "restricciones",
  "entregables",
  "exclusiones",
  "frameworks",
  "basesDatos",
  "herramientas",
  "integraciones",
  "riesgos",
  "requisitosNoFuncionales",
] as const;
const textosNecesidad = ["nombre", "detalle"] as const;
const listasNecesidad = ["entregables", "aplicaciones", "criterios"] as const;

export function copiarAnalisis(
  datos: DatosAnalisisResponseDTO,
): DatosAnalisisResponseDTO {
  return {
    ...datos,
    restricciones: [...datos.restricciones],
    entregables: [...datos.entregables],
    exclusiones: [...datos.exclusiones],
    frameworks: [...datos.frameworks],
    basesDatos: [...datos.basesDatos],
    herramientas: [...datos.herramientas],
    integraciones: [...datos.integraciones],
    riesgos: [...datos.riesgos],
    requisitosNoFuncionales: [...datos.requisitosNoFuncionales],
    necesidades: datos.necesidades.map((necesidad) => ({
      ...necesidad,
      entregables: [...necesidad.entregables],
      aplicaciones: [...necesidad.aplicaciones],
      criterios: [...necesidad.criterios],
    })),
  };
}

function listaLlena(lista: string[]): boolean {
  return lista.some((valor) => valor.trim().length > 0);
}

function fusionarNecesidad(
  actual: NecesidadFuncional,
  encontrada: NecesidadFuncional,
  extraidos: string[],
  actualizables: ReadonlySet<string>,
): void {
  const ruta = "necesidades." + actual.id + ".";
  for (const campo of textosNecesidad) {
    if (
      (!actual[campo].trim() || actualizables.has(ruta + campo)) &&
      encontrada[campo].trim()
    ) {
      actual[campo] = encontrada[campo].trim();
      extraidos.push("necesidades." + actual.id + "." + campo);
    }
  }
  for (const campo of listasNecesidad) {
    if (
      (!listaLlena(actual[campo]) || actualizables.has(ruta + campo)) &&
      listaLlena(encontrada[campo])
    ) {
      actual[campo] = encontrada[campo]
        .map((valor) => valor.trim())
        .filter(Boolean);
      extraidos.push("necesidades." + actual.id + "." + campo);
    }
  }
}

/** Completa vacíos y actualiza los campos extraídos que se autoricen. */
export function fusionarExtraccion(
  entrada: DatosAnalisisResponseDTO,
  encontrados: DatosAnalisisResponseDTO,
  marcasActualizables: string[] = [],
): ExtraccionResponse {
  const analisis = copiarAnalisis(entrada);
  const extraidos: string[] = [];
  const actualizables = new Set(marcasActualizables);
  const nombreDe = (necesidad: NecesidadFuncional) =>
    normalizarEtiqueta(necesidad.nombre);
  const nuevosNombres = new Set(
    encontrados.necesidades.map(nombreDe).filter(Boolean),
  );
  if (actualizables.size && nuevosNombres.size) {
    analisis.necesidades = analisis.necesidades.filter((necesidad) => {
      if (nuevosNombres.has(nombreDe(necesidad))) return true;
      const completos = [
        ...textosNecesidad.filter((campo) => necesidad[campo].trim()),
        ...listasNecesidad.filter((campo) => listaLlena(necesidad[campo])),
      ];
      return (
        !completos.length ||
        completos.some(
          (campo) =>
            !actualizables.has("necesidades." + necesidad.id + "." + campo),
        )
      );
    });
  }
  for (const campo of camposTexto) {
    if (
      (!analisis[campo].trim() || actualizables.has(campo)) &&
      encontrados[campo].trim()
    ) {
      analisis[campo] = encontrados[campo].trim();
      extraidos.push(campo);
    }
  }
  for (const campo of camposLista) {
    if (
      (!listaLlena(analisis[campo]) || actualizables.has(campo)) &&
      listaLlena(encontrados[campo])
    ) {
      analisis[campo] = encontrados[campo]
        .map((valor) => valor.trim())
        .filter(Boolean);
      extraidos.push(campo);
    }
  }
  for (const actual of analisis.necesidades) {
    const clave = nombreDe(actual);
    if (
      !clave ||
      analisis.necesidades.filter((necesidad) => nombreDe(necesidad) === clave)
        .length !== 1
    )
      continue;
    const coincidencias = encontrados.necesidades.filter(
      (necesidad) => nombreDe(necesidad) === clave,
    );
    if (coincidencias.length === 1 && coincidencias[0])
      fusionarNecesidad(actual, coincidencias[0], extraidos, actualizables);
  }
  if (analisis.necesidades.length === 0 || actualizables.size > 0) {
    const existentes = new Set(
      analisis.necesidades.map(nombreDe).filter(Boolean),
    );
    for (const encontrada of encontrados.necesidades) {
      if (existentes.has(nombreDe(encontrada))) continue;
      const nueva: NecesidadFuncional = {
        id: encontrada.id,
        nombre: "",
        detalle: "",
        entregables: [],
        aplicaciones: [],
        criterios: [],
      };
      fusionarNecesidad(nueva, encontrada, extraidos, actualizables);
      analisis.necesidades.push(nueva);
    }
  }
  const completados = contarCamposCompletos(analisis);
  const total = contarCamposAnalisis(analisis);
  return {
    analisis,
    extraidos,
    resumen: {
      completados,
      total,
      porcentaje: Math.round((completados / total) * 100),
      necesidadesDetectadas: encontrados.necesidades.length,
      necesidadesIncompletas: analisis.necesidades
        .filter((necesidad) => !necesidadCompleta(necesidad))
        .map((necesidad) => necesidad.nombre.trim() || "Necesidad sin nombre"),
      respetados: completados - extraidos.length,
      obligatoriosPendientes: camposObligatoriosPendientes(analisis),
    },
  };
}
