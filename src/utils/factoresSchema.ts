import type { DatosFactor, Factor } from "@/models/Factores/Factor";
import type { InicializarFactoresResponse } from "@/models/Factores/FactoresResponse";
import { validarFactor } from "@/utils/calculoFactores";
import { isRecord } from "@/utils/isRecord";

// TODO: confirmar el texto técnico cuando se conecte el contrato definitivo.
const fallo = () =>
  new Error("El servicio devolvió factores con un formato inválido.");
const texto = (valor: unknown): string => {
  if (typeof valor !== "string") throw fallo();
  return valor;
};
const numero = (valor: unknown): number => {
  if (typeof valor !== "number" || !Number.isFinite(valor)) throw fallo();
  return valor;
};
function factor(valor: unknown): Factor {
  if (!isRecord(valor)) throw fallo();
  if (valor.grupo !== "comunes" && valor.grupo !== "especificos") throw fallo();
  if (
    valor.origen !== "IA" &&
    valor.origen !== "Manual" &&
    valor.origen !== "Catalogo"
  )
    throw fallo();
  const datos: DatosFactor = {
    grupo: valor.grupo,
    nombre: texto(valor.nombre),
    descripcion: texto(valor.descripcion),
    porcentajeBase: numero(valor.porcentajeBase),
    porcentajeDesarrollo: numero(valor.porcentajeDesarrollo),
    porcentajeCalidad: numero(valor.porcentajeCalidad),
    comentario: texto(valor.comentario),
  };
  const id = texto(valor.id);
  if (!id.trim() || validarFactor(datos).length) throw fallo();
  return { ...datos, id, origen: valor.origen };
}
export function parsearFactores(valor: unknown): Factor[] {
  if (!Array.isArray(valor)) throw fallo();
  const factores = valor.map((item: unknown) => factor(item));
  if (new Set(factores.map((item) => item.id)).size !== factores.length)
    throw fallo();
  return factores;
}
export function parsearInicializarFactoresResponse(
  valor: unknown,
): InicializarFactoresResponse {
  if (!isRecord(valor)) throw fallo();
  return { factores: parsearFactores(valor.factores) };
}
