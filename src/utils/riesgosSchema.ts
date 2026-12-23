import { DISCIPLINAS_RIESGO } from "@/config/riesgos";
import type { DatosRiesgo, RiskFactor } from "@/models/Factores/Riesgos/Riesgos";
import { crearHorasRiesgo, horasRiesgoValidas } from "@/utils/calculoRiesgos";
import { isRecord } from "@/utils/isRecord";

const errorFormato = () =>
  new Error("Los datos de Riesgos tienen un formato inválido.");

export function parsearDatosRiesgo(valor: unknown): DatosRiesgo {
  if (
    !isRecord(valor) ||
    typeof valor.nombre !== "string" ||
    !valor.nombre.trim() ||
    typeof valor.comentarios !== "string" ||
    !isRecord(valor.horas)
  )
    throw errorFormato();
  const horas = crearHorasRiesgo();
  for (const { id } of DISCIPLINAS_RIESGO) {
    const valorHora = valor.horas[id];
    if (typeof valorHora !== "number" || !horasRiesgoValidas(valorHora))
      throw errorFormato();
    horas[id] = valorHora;
  }
  return {
    nombre: valor.nombre.trim(),
    comentarios: valor.comentarios.trim(),
    horas,
  };
}

export function parsearRiesgos(valor: unknown): RiskFactor[] {
  if (!Array.isArray(valor)) throw errorFormato();
  const riesgos = valor.map((item: unknown): RiskFactor => {
    if (
      !isRecord(item) ||
      typeof item.id !== "string" ||
      !item.id.trim() ||
      typeof item.esIA !== "boolean"
    )
      throw errorFormato();
    return { id: item.id, esIA: item.esIA, ...parsearDatosRiesgo(item) };
  });
  if (new Set(riesgos.map(({ id }) => id)).size !== riesgos.length)
    throw errorFormato();
  return riesgos;
}
