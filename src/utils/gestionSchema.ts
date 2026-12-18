import { ETAPAS_GESTION, PERFILES_GESTION } from "@/config/gestion";
import type { RolGestion } from "@/models/Factores/Gestion";
import {
  diasGestionValidos,
  porcentajeGestionValido,
} from "@/utils/calculoGestion";
import { isRecord } from "@/utils/isRecord";

export function parsearRolesGestion(valor: unknown): RolGestion[] {
  const fallo = () => new Error("El formato del borrador no es válido.");
  if (!Array.isArray(valor)) throw fallo();
  const roles = valor.map((rol: unknown): RolGestion => {
    if (
      !isRecord(rol) ||
      typeof rol.alcance !== "string" ||
      (rol.origen !== "IA" && rol.origen !== "Manual") ||
      !Array.isArray(rol.asignaciones) ||
      !rol.asignaciones.length
    )
      throw fallo();
    const perfil = PERFILES_GESTION.find((nombre) => nombre === rol.perfil);
    if (!perfil) throw fallo();
    const asignaciones = rol.asignaciones.map((fila: unknown) => {
      if (
        !isRecord(fila) ||
        typeof fila.dias !== "number" ||
        !diasGestionValidos(fila.dias) ||
        typeof fila.porcentaje !== "number" ||
        !porcentajeGestionValido(fila.porcentaje) ||
        typeof fila.comentario !== "string"
      )
        throw fallo();
      const etapa = ETAPAS_GESTION.find(
        (item) => item.nombre === fila.etapa,
      )?.nombre;
      if (!etapa) throw fallo();
      return {
        etapa,
        dias: fila.dias,
        porcentaje: fila.porcentaje,
        comentario: fila.comentario,
      };
    });
    if (
      new Set(asignaciones.map((fila) => fila.etapa)).size !==
      asignaciones.length
    )
      throw fallo();
    asignaciones.sort(
      (a, b) =>
        ETAPAS_GESTION.findIndex((item) => item.nombre === a.etapa) -
        ETAPAS_GESTION.findIndex((item) => item.nombre === b.etapa),
    );
    return { perfil, alcance: rol.alcance, origen: rol.origen, asignaciones };
  });
  if (new Set(roles.map((rol) => rol.perfil)).size !== roles.length)
    throw fallo();
  return roles;
}
