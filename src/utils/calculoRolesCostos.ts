import {
  DISCIPLINAS,
  ETIQUETA_DISCIPLINA,
  TOLERANCIA_DISTRIBUCION,
} from "@/config/rolesCostos";
import type { HorasResumen } from "@/models/Resumen/ResumenEstimacion";
import type {
  DisciplinaGroup,
  RolPerfil,
  RolesTotals,
} from "@/models/RolesCostos/RolesCostos";
import { redondearHalfUp } from "@/utils/redondeo";

export function calcularImportesRol(
  horasDisciplina: number | null,
  porcentaje: number,
  tarifa: number,
): { horasAsignadas: number | null; costoTotal: number | null } {
  if (horasDisciplina === null)
    return { horasAsignadas: null, costoTotal: null };
  const horasAsignadas = horasDisciplina * (porcentaje / 100);
  const costo = horasAsignadas * tarifa;
  return {
    horasAsignadas: Number.isFinite(horasAsignadas) ? horasAsignadas : null,
    costoTotal: Number.isFinite(costo) ? redondearHalfUp(costo, 2) : null,
  };
}

export function sumaPorcentajes(
  roles: readonly { porcentaje: number }[],
): number {
  return roles.reduce((suma, rol) => suma + rol.porcentaje, 0);
}

export function esDistribucionValida(suma: number): boolean {
  return Math.abs(suma - 100) <= TOLERANCIA_DISTRIBUCION;
}

function sumarImportes(
  importes: readonly (number | null)[],
  decimales: number,
): number | null {
  let total = 0;
  for (const importe of importes) {
    if (importe === null) return null;
    total += importe;
  }
  return Number.isFinite(total) ? redondearHalfUp(total, decimales) : null;
}

export function tieneHorasDisciplina(
  horasDisciplina: number | null,
): horasDisciplina is number {
  return (
    horasDisciplina !== null &&
    Number.isFinite(horasDisciplina) &&
    horasDisciplina > 0
  );
}

export function calcularHorasAsignadas(
  horasDisciplina: number | null,
  porcentaje: number,
): number | null {
  if (!tieneHorasDisciplina(horasDisciplina) || !Number.isFinite(porcentaje))
    return null;
  const horas = horasDisciplina * (porcentaje / 100);
  return Number.isFinite(horas) ? horas : null;
}

export function calcularRolesCostos(
  roles: readonly RolPerfil[],
  horas: HorasResumen,
  esfuerzoResumen: number | null,
) {
  const grupos: DisciplinaGroup[] = DISCIPLINAS.map(({ id }) => {
    const seleccion = roles.filter((rol) => rol.disciplina === id);
    const sumaPorcentaje = sumaPorcentajes(seleccion);
    const definida = tieneHorasDisciplina(horas[id]);
    return {
      disciplina: id,
      horasDisciplina: horas[id],
      sumaPorcentaje,
      esValida: definida ? esDistribucionValida(sumaPorcentaje) : true,
      roles: seleccion.map((rol) => ({
        rol,
        ...calcularImportesRol(horas[id], rol.porcentaje, rol.tarifaPen),
      })),
    };
  });
  const filas = grupos.flatMap((grupo) => grupo.roles);
  const horasAsignadas = filas.reduce<number>(
    (total, fila) => total + (fila.horasAsignadas ?? 0),
    0,
  );
  const costoTotal = sumarImportes(
    filas.map((fila) => fila.costoTotal),
    2,
  );
  const ponderadas = filas.reduce<number>(
    (total, fila) => total + (fila.horasAsignadas ?? 0) * fila.rol.tarifaPen,
    0,
  );
  const horasDefinidas = grupos.reduce<number>(
    (total, grupo) =>
      total +
      (tieneHorasDisciplina(grupo.horasDisciplina) ? grupo.horasDisciplina : 0),
    0,
  );
  const totales: RolesTotals = {
    horasAsignadas,
    costoTotal,
    rolesActivos: filas.length,
    tarifaPonderada: horasAsignadas === 0 ? 0 : ponderadas / horasAsignadas,
    porcentajeDistribuido:
      horasDefinidas === 0 ? 0 : (horasAsignadas / horasDefinidas) * 100,
  };
  const distribucionValida = grupos.every((grupo) => grupo.esValida);
  const esfuerzoConsistente =
    esfuerzoResumen === null ||
    Math.abs(horasAsignadas - esfuerzoResumen) <= 0.1;
  return { grupos, totales, distribucionValida, esfuerzoConsistente };
}

export function motivoBloqueoRoles(
  calculo: ReturnType<typeof calcularRolesCostos>,
): string | null {
  const invalidas = calculo.grupos
    .filter((grupo) => !grupo.esValida)
    .map((grupo) => ETIQUETA_DISCIPLINA[grupo.disciplina]);
  if (invalidas.length)
    return (
      "Cada disciplina debe sumar 100% para continuar. Revisa: " +
      invalidas.join(", ") +
      "."
    );
  return null;
}
