import { ETIQUETA_DISCIPLINA } from "@/config/rolesCostos";
import type {
  DatosRolPerfil,
  Disciplina,
  RolPerfil,
} from "@/models/RolesCostos/RolesCostos";
import { isRecord } from "@/utils/isRecord";

const errorFormato = () =>
  new Error("Los datos del rol tienen un formato inválido.");

export function esDisciplina(valor: unknown): valor is Disciplina {
  return typeof valor === "string" && Object.hasOwn(ETIQUETA_DISCIPLINA, valor);
}

export function parsearDatosRol(valor: unknown): DatosRolPerfil {
  if (
    !isRecord(valor) ||
    !esDisciplina(valor.disciplina) ||
    typeof valor.nombre !== "string" ||
    !valor.nombre.trim() ||
    typeof valor.comentario !== "string" ||
    typeof valor.tarifaPen !== "number" ||
    !Number.isFinite(valor.tarifaPen) ||
    valor.tarifaPen <= 0 ||
    typeof valor.porcentaje !== "number" ||
    !Number.isFinite(valor.porcentaje) ||
    valor.porcentaje <= 0 ||
    valor.porcentaje > 100
  ) {
    throw errorFormato();
  }
  return {
    nombre: valor.nombre.trim(),
    disciplina: valor.disciplina,
    tarifaPen: valor.tarifaPen,
    porcentaje: valor.porcentaje,
    comentario: valor.comentario.trim(),
  };
}

export function parsearRolesCostos(valor: unknown): RolPerfil[] {
  if (!Array.isArray(valor)) throw errorFormato();
  const roles = valor.map((item: unknown): RolPerfil => {
    if (
      !isRecord(item) ||
      typeof item.id !== "string" ||
      !item.id.trim() ||
      typeof item.esIA !== "boolean" ||
      (item.nombreCorto !== undefined &&
        (typeof item.nombreCorto !== "string" || !item.nombreCorto.trim()))
    ) {
      throw errorFormato();
    }
    return {
      ...parsearDatosRol(item),
      id: item.id,
      esIA: item.esIA,
      ...(item.nombreCorto === undefined
        ? {}
        : { nombreCorto: item.nombreCorto.trim() }),
    };
  });
  if (new Set(roles.map((rol) => rol.id)).size !== roles.length)
    throw errorFormato();
  return roles;
}
