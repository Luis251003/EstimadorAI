import {
  COMPLEJIDADES,
  ORIGENES_REQUERIMIENTO,
  USABILIDADES,
  type Requerimiento,
} from "@/models/Requerimientos/Requerimiento";
import { isRecord } from "@/utils/isRecord";

const errorFormato = (): Error =>
  new Error("El formato de los requerimientos no es válido.");

function leerTexto(valor: unknown): string {
  if (typeof valor !== "string") throw errorFormato();
  return valor;
}

function leerTextoNoVacio(valor: unknown): string {
  const texto = leerTexto(valor);
  if (!texto.trim()) throw errorFormato();
  return texto;
}

function leerTextoONulo(valor: unknown): string | null {
  return valor === null ? null : leerTexto(valor);
}

function leerNumero(valor: unknown): number {
  if (typeof valor !== "number" || !Number.isFinite(valor) || valor < 0)
    throw errorFormato();
  return valor;
}

function leerOpcion<T>(valor: unknown, opciones: readonly T[]): T {
  const opcion = opciones.find((item) => item === valor);
  if (opcion === undefined) throw errorFormato();
  return opcion;
}

function leerRequerimiento(valor: unknown): Requerimiento {
  if (!isRecord(valor)) throw errorFormato();
  const origen = leerOpcion(valor.origen, ORIGENES_REQUERIMIENTO);
  const necesidadId =
    valor.necesidadId === null ? null : leerTextoNoVacio(valor.necesidadId);
  return {
    id: leerTextoNoVacio(valor.id),
    codigo: leerTextoNoVacio(valor.codigo),
    nombre: leerTextoNoVacio(valor.nombre),
    descripcion: leerTextoNoVacio(valor.descripcion),
    complejidadCodigo: leerOpcion(valor.complejidadCodigo, COMPLEJIDADES),
    complejidadRequerimiento: leerOpcion(
      valor.complejidadRequerimiento,
      COMPLEJIDADES,
    ),
    usabilidad: leerOpcion(valor.usabilidad, USABILIDADES),
    necesidadId,
    lenguaje: leerTextoNoVacio(valor.lenguaje),
    plataforma: leerTextoNoVacio(valor.plataforma),
    comentario: leerTextoONulo(valor.comentario),
    origen,
    productividad: leerNumero(valor.productividad),
    tamanio: leerNumero(valor.tamanio),
    tamanioTotal: leerNumero(valor.tamanioTotal),
    esfuerzo: leerNumero(valor.esfuerzo),
  };
}

export function parsearRequerimientos(valor: unknown): Requerimiento[] {
  if (!Array.isArray(valor)) throw errorFormato();
  const requerimientos = valor.map((item: unknown) => leerRequerimiento(item));
  if (new Set(requerimientos.map((item) => item.id)).size !== requerimientos.length)
    throw errorFormato();
  return requerimientos;
}