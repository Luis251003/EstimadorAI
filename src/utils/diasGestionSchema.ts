import { FASES } from "@/config/fasesCostos";
import { CANTIDAD_PERSONAS_OPCIONES } from "@/config/gestion";
import type { EstadoDiasGestion } from "@/models/DiasGestion/DiasGestion";
import type { RolGestion } from "@/models/Factores/Gestion";
import {
  crearEstadoDiasGestionInicial,
  normalizarCantidadPersonas,
} from "@/utils/calculoDiasGestion";
import { isRecord } from "@/utils/isRecord";

function invalido(): never {
  throw new Error("El formato del borrador de Días y Gestión no es válido.");
}

// Un campo vacío o fuera de rango se puede guardar en curso, pero no confirmar.
function numero(valor: unknown): number | null {
  return valor === null || (typeof valor === "number" && Number.isFinite(valor))
    ? valor
    : invalido();
}

export function parsearDiasGestion(
  valor: unknown,
  roles: readonly RolGestion[],
): EstadoDiasGestion {
  const estado = crearEstadoDiasGestionInicial(roles);
  if (valor === undefined) return estado;
  if (!isRecord(valor)) return invalido();
  const { personasPorRol, capacidades, asignacionesPorFase } = valor;
  if (
    !isRecord(personasPorRol) ||
    !isRecord(capacidades) ||
    !isRecord(asignacionesPorFase)
  )
    return invalido();
  estado.personasPorRol = Object.fromEntries(
    Object.entries(personasPorRol).map(([id, n]) => {
      if (
        !id.trim() ||
        typeof n !== "number" ||
        normalizarCantidadPersonas(n) !== n
      )
        return invalido();
      return [id, n];
    }),
  );
  for (const n of CANTIDAD_PERSONAS_OPCIONES)
    estado.capacidades[n] = numero(capacidades[n]);
  for (const { id } of FASES)
    estado.asignacionesPorFase[id] = numero(asignacionesPorFase[id]);
  estado.horasPorJornada = numero(valor.horasPorJornada);
  estado.juicioExpertosPlanificacion = numero(
    valor.juicioExpertosPlanificacion,
  );
  return estado;
}
