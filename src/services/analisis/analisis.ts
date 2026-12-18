import { httpClient } from "@/config/httpClient";
import type {
  DatosAnalisisResponseDTO,
  NecesidadFuncional,
} from "@/models/Analisis/DatosAnalisisResponseDTO";
import { isRecord } from "@/utils/isRecord";
import { validarDocumento } from "./documentos";

const ENDPOINT = "http://127.0.0.1:8081/api";

export function prepararEntrada(analisis: DatosAnalisisResponseDTO) {
  const lista = (valores: string[]) =>
    valores
      .map((valor) => valor.trim())
      .filter(Boolean)
      .join("\n");
  const funcionales = analisis.necesidades
    .map((necesidad, indice) =>
      [
        "Necesidad #" + (indice + 1),
        necesidad.nombre.trim(),
        necesidad.detalle.trim(),
        ...(
          [
            ["Entregables", necesidad.entregables],
            ["Aplicaciones", necesidad.aplicaciones],
            ["Criterios de aceptación", necesidad.criterios],
          ] as const
        ).flatMap(([etiqueta, valores]) =>
          valores.some((valor) => valor.trim())
            ? [etiqueta + ":\n" + lista(valores)]
            : [],
        ),
      ].join("\n"),
    )
    .join("\n\n");
  return {
    nombre: analisis.nombre.trim(),
    descripcion: analisis.descripcion.trim(),
    problema: analisis.problema.trim(),
    objetivo: analisis.objetivo.trim(),
    alcance: analisis.alcance.trim(),
    exclusiones: lista(analisis.exclusiones),
    entregables: lista(analisis.entregables),
    funcionales,
    no_funcionales: lista(analisis.requisitosNoFuncionales),
    lenguajes: analisis.lenguaje.trim(),
    frameworks: lista(analisis.frameworks),
    base_datos: lista(analisis.basesDatos),
    herramientas: lista(analisis.herramientas),
    integraciones: lista(analisis.integraciones),
    restricciones: [
      ...analisis.restricciones
        .map((valor) => valor.trim())
        .filter(Boolean)
        .map((valor) => "Restricción: " + valor),
      ...analisis.riesgos
        .map((valor) => valor.trim())
        .filter(Boolean)
        .map((valor) => "Riesgo: " + valor),
    ].join("\n"),
    observaciones: analisis.observaciones.trim(),
  };
}

function esListaDeTexto(valor: unknown): valor is string[] {
  return (
    Array.isArray(valor) &&
    valor.every((elemento) => typeof elemento === "string")
  );
}

function esNecesidadFuncional(valor: unknown): valor is NecesidadFuncional {
  return (
    isRecord(valor) &&
    typeof valor.id === "string" &&
    typeof valor.nombre === "string" &&
    typeof valor.detalle === "string" &&
    esListaDeTexto(valor.entregables) &&
    esListaDeTexto(valor.aplicaciones) &&
    esListaDeTexto(valor.criterios)
  );
}

function esDatosAnalisisResponseDTO(
  valor: unknown,
): valor is DatosAnalisisResponseDTO {
  return (
    isRecord(valor) &&
    typeof valor.nombre === "string" &&
    typeof valor.descripcion === "string" &&
    typeof valor.objetivo === "string" &&
    typeof valor.problema === "string" &&
    typeof valor.alcance === "string" &&
    esListaDeTexto(valor.restricciones) &&
    esListaDeTexto(valor.entregables) &&
    esListaDeTexto(valor.exclusiones) &&
    Array.isArray(valor.necesidades) &&
    valor.necesidades.every(esNecesidadFuncional) &&
    esListaDeTexto(valor.requisitosNoFuncionales) &&
    typeof valor.lenguaje === "string" &&
    esListaDeTexto(valor.frameworks) &&
    esListaDeTexto(valor.basesDatos) &&
    esListaDeTexto(valor.herramientas) &&
    esListaDeTexto(valor.integraciones) &&
    esListaDeTexto(valor.riesgos) &&
    typeof valor.observaciones === "string"
  );
}

export const analisisService = {
  async extraerDocumento(
    documento: File,
    signal?: AbortSignal,
  ): Promise<DatosAnalisisResponseDTO> {
    validarDocumento(documento);
    const formulario = new FormData();
    formulario.append("archivo", documento);

    const respuesta = await httpClient.request(
      `${ENDPOINT}/a1/documentos/extraer`,
      {
        method: "POST",
        body: formulario,
        signal,
      },
    );
    if (!esDatosAnalisisResponseDTO(respuesta)) {
      throw new Error(
        "La API de análisis devolvió un DTO con formato inválido.",
      );
    }
    return respuesta;
  },
};
