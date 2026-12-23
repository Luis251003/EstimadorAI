import { EQUIPO_TESTING, MAX_NOMBRE_TESTING } from "@/config/testing";
import type { ActividadTesting } from "@/models/Factores/Testing/Testing";
import {
  esMetodoTesting,
  parametroTestingValido,
} from "@/utils/calculoTesting";
import { isRecord } from "@/utils/isRecord";

// TODO: confirmar el texto para datos de Testing inválidos.
const errorFormato = () =>
  new Error("Los datos de Testing tienen un formato inválido.");

export function parsearActividadesTesting(valor: unknown): ActividadTesting[] {
  if (!Array.isArray(valor)) throw errorFormato();
  const actividades = valor.map((item: unknown): ActividadTesting => {
    if (
      !isRecord(item) ||
      typeof item.id !== "string" ||
      !item.id.trim() ||
      typeof item.nombre !== "string" ||
      !item.nombre.trim() ||
      item.nombre.trim().length > MAX_NOMBRE_TESTING ||
      !esMetodoTesting(item.metodo) ||
      typeof item.parametro !== "number" ||
      !parametroTestingValido(item.metodo, item.parametro) ||
      typeof item.comentario !== "string" ||
      (item.origen !== "IA" && item.origen !== "Manual") ||
      item.equipo !== EQUIPO_TESTING ||
      typeof item.referenciaUat1 !== "boolean"
    )
      throw errorFormato();

    return {
      id: item.id,
      nombre: item.nombre.trim(),
      metodo: item.metodo,
      parametro: item.parametro,
      comentario: item.comentario.trim(),
      origen: item.origen,
      referenciaUat1: item.referenciaUat1,
      equipo: EQUIPO_TESTING,
    };
  });
  const referencias = actividades.filter(
    (actividad) => actividad.referenciaUat1,
  );
  if (
    new Set(actividades.map((actividad) => actividad.id)).size !==
      actividades.length ||
    referencias.length > 1 ||
    actividades.some(
      (actividad) =>
        actividad.metodo === "uat1" &&
        (actividad.referenciaUat1 || !referencias.length),
    )
  )
    throw errorFormato();

  return actividades;
}
