import { HttpError, httpClient } from "@/config/httpClient";
import type {
  DatosAnalisisResponseDTO,
  NecesidadFuncional,
} from "@/models/Analisis/DatosAnalisisResponseDTO";
import { prepararEntrada } from "@/services/analisis/analisis";
import { isRecord } from "@/utils/isRecord";

export interface ContextoFicha {
  cliente: string;
  perfiles: string;
  tipo: "new" | "ongoing";
  soporte: boolean;
}

interface ElementoFicha {
  id: string;
  nombre: string;
  descripcion: string;
}

export interface RevisionFicha {
  revision: number;
  contexto: ContextoFicha;
  coincide: boolean;
  parcial: boolean;
  confirmada: boolean;
  bloques: string[];
  ficha: Record<string, unknown> | null;
  requisitos: ElementoFicha[];
  trabajo: { estado: "en_curso" | "completo" | "error"; error: string } | null;
}

const separar = (texto: string) => [
  ...new Set(
    texto
      .split(/[;\n]/)
      .map((parte) => parte.trim())
      .filter(Boolean),
  ),
];
const ruta = (id: string) => "/api/a1/projects/" + encodeURIComponent(id);
const texto = (valor: unknown) => (typeof valor === "string" ? valor : "");

function prepararFormulario(
  analisis: DatosAnalisisResponseDTO,
  contexto: ContextoFicha,
) {
  const entrada = prepararEntrada(analisis);
  const restricciones = (
    [
      ["Problema", entrada.problema],
      ["Entregables", entrada.entregables],
      ["Requerimientos no funcionales", entrada.no_funcionales],
      ["Lenguajes", entrada.lenguajes],
      ["Frameworks", entrada.frameworks],
      ["Base de datos", entrada.base_datos],
      ["Herramientas", entrada.herramientas],
      ["Integraciones", entrada.integraciones],
      ["Restricciones y riesgos", entrada.restricciones],
      ["Observaciones", entrada.observaciones],
    ] as const
  )
    .filter(([, valor]) => valor)
    .map(([campo, valor]) => campo + ": " + valor)
    .join("\n");
  return {
    nombre: entrada.nombre,
    descripcion: entrada.descripcion,
    objetivo: entrada.objetivo,
    necesidades: entrada.funcionales,
    dentro_alcance: entrada.alcance,
    fuera_alcance: entrada.exclusiones || "Exclusiones no especificadas.",
    cliente: contexto.cliente.trim(),
    perfiles: separar(contexto.perfiles),
    tipo: contexto.tipo,
    soporte: contexto.soporte,
    restricciones,
  };
}

function rutaInvalida(): never {
  throw new Error(
    "El agente de análisis devolvió una ficha con un formato inválido.",
  );
}

function leerContexto(datos: Record<string, unknown>): Record<string, unknown> {
  if (!texto(datos.contexto_formulario)) return {};
  let contexto: unknown;
  try {
    contexto = JSON.parse(texto(datos.contexto_formulario));
  } catch {
    rutaInvalida();
  }
  return isRecord(contexto) ? contexto : rutaInvalida();
}

function adaptar(
  payload: unknown,
  id: string,
  analisis: DatosAnalisisResponseDTO,
): RevisionFicha {
  if (
    !isRecord(payload) ||
    payload.proyecto_id !== id ||
    !isRecord(payload.proyecto)
  )
    rutaInvalida();
  const {
    revision,
    datos,
    ficha,
    bloques_completados: bloques,
    revision_humana: revisionHumana,
    analisis_parcial: parcial,
  } = payload.proyecto;
  if (
    typeof revision !== "number" ||
    !Number.isSafeInteger(revision) ||
    revision < 0 ||
    !isRecord(datos) ||
    (ficha !== null && !isRecord(ficha)) ||
    typeof parcial !== "boolean" ||
    !Array.isArray(bloques) ||
    !bloques.every((valor: unknown) => typeof valor === "string")
  )
    rutaInvalida();
  const guardado = leerContexto(datos);
  const contexto: ContextoFicha = {
    cliente: texto(guardado.cliente),
    perfiles: Array.isArray(guardado.perfiles)
      ? guardado.perfiles.map(texto).join("\n")
      : "",
    tipo: guardado.tipo === "ongoing" ? "ongoing" : "new",
    soporte: guardado.soporte === true,
  };
  const formulario = prepararFormulario(analisis, contexto);
  const coincide = Object.entries(formulario).every(
    ([campo, valor]) =>
      JSON.stringify(guardado[campo] ?? datos[campo]) === JSON.stringify(valor),
  );
  const filas = ficha?.requisitos_funcionales ?? [];
  if (!Array.isArray(filas)) rutaInvalida();
  const requisitos = filas.map((fila: unknown) => {
    if (
      !isRecord(fila) ||
      !texto(fila.nombre).trim() ||
      !texto(fila.descripcion).trim()
    )
      rutaInvalida();
    return {
      id: texto(fila.id),
      nombre: texto(fila.nombre),
      descripcion: texto(fila.descripcion),
    };
  });
  let trabajo: RevisionFicha["trabajo"] = null;
  if (payload.trabajo !== null) {
    const valor = payload.trabajo;
    if (
      !isRecord(valor) ||
      !["en_curso", "completo", "error"].some(
        (estado) => estado === valor.estado,
      )
    )
      rutaInvalida();
    const { estado } = valor;
    if (estado === "en_curso" || estado === "completo" || estado === "error") {
      trabajo = { estado, error: texto(valor.error) };
    }
  }
  return {
    revision,
    contexto,
    coincide,
    parcial,
    confirmada: revisionHumana === "confirmada",
    bloques,
    ficha,
    requisitos,
    trabajo,
  };
}

export const fichaProyectoService = {
  async obtener(
    id: string,
    analisis: DatosAnalisisResponseDTO,
    signal: AbortSignal,
  ): Promise<RevisionFicha | null> {
    try {
      return adaptar(
        await httpClient.request(ruta(id), { signal }),
        id,
        analisis,
      );
    } catch (error) {
      if (error instanceof HttpError && error.status === 404) return null;
      throw error;
    }
  },

  async iniciar(
    id: string,
    analisis: DatosAnalisisResponseDTO,
    contexto: ContextoFicha,
    actual: RevisionFicha | null,
    signal: AbortSignal,
  ): Promise<RevisionFicha> {
    if (actual?.trabajo?.estado === "en_curso") return actual;
    const formulario = prepararFormulario(analisis, contexto);
    if (
      formulario.descripcion.length < 30 ||
      formulario.descripcion.length > 5000 ||
      formulario.nombre.length < 3 ||
      formulario.nombre.length > 140
    ) {
      throw new Error(
        "Para generar la ficha, usa de 3 a 140 caracteres en el nombre y de 30 a 5000 en la descripción del proyecto.",
      );
    }
    if (!formulario.cliente || !formulario.perfiles.length)
      throw new Error("Indica el cliente y al menos un perfil de usuario.");
    const guardada = adaptar(
      await httpClient.request(ruta(id), {
        method: "PUT",
        body: { revision: actual?.revision ?? null, formulario },
        signal,
      }),
      id,
      analisis,
    );
    return adaptar(
      await httpClient.request(ruta(id) + "/analyze", {
        method: "POST",
        body: {
          revision: guardada.revision,
          solicitud_id: crypto.randomUUID(),
          reiniciar: guardada.ficha !== null && !guardada.parcial,
        },
        signal,
      }),
      id,
      analisis,
    );
  },

  async confirmar(
    id: string,
    analisis: DatosAnalisisResponseDTO,
    actual: RevisionFicha,
    signal: AbortSignal,
  ): Promise<RevisionFicha> {
    return adaptar(
      await httpClient.request(ruta(id) + "/confirm", {
        method: "POST",
        body: { revision: actual.revision, ficha: actual.ficha },
        signal,
      }),
      id,
      analisis,
    );
  },
};

export function incorporarRequisitos(
  analisis: DatosAnalisisResponseDTO,
  requisitos: ElementoFicha[],
): NecesidadFuncional[] {
  const clave = (nombre: string) =>
    nombre.trim().replace(/\s+/g, " ").toLocaleLowerCase("es");
  const nombres = new Set(
    analisis.necesidades.map((necesidad) => clave(necesidad.nombre)),
  );
  const necesidades = [...analisis.necesidades];
  for (const requisito of requisitos) {
    const nombre = clave(requisito.nombre);
    if (nombres.has(nombre)) continue;
    nombres.add(nombre);
    necesidades.push({
      id: crypto.randomUUID(),
      nombre: requisito.nombre,
      detalle: requisito.descripcion,
      entregables: [],
      aplicaciones: [],
      criterios: [],
    });
  }
  return necesidades;
}
