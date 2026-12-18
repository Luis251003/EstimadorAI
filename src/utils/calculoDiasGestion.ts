import {
  horasDeGestion,
  porcentajeGestionValido,
} from "@/utils/calculoGestion";
import { FASES } from "@/config/fasesCostos";
import {
  CANTIDAD_PERSONAS_OPCIONES,
  CAPACIDAD_POR_DEFECTO,
  DIAS_PLANIFICACION_DEFAULT,
  JORNADA_GESTION,
  MAX_HORAS_JORNADA,
  MAX_PERSONAS_ROL,
  MIN_PERSONAS_ROL,
} from "@/config/gestion";
import type {
  CantidadPersonas,
  CapacidadPorPersonas,
  CeldaDiaRol,
  ErroresDiasGestion,
  EstadoDiasGestion,
  FaseMasLarga,
  FilaDiasRol,
  FilaEquipoProyecto,
  FilaGestionFase,
  ResultadoDiasGestion,
  ResumenFaseDias,
} from "@/models/DiasGestion/DiasGestion";
import type { RolGestion } from "@/models/Factores/Gestion";
import type { FaseId } from "@/models/FasesCostos/FasesCostos";
import type { FilaHorasRolFase } from "@/utils/calculoFasesHoras";

export function crearCapacidadesPorDefecto(): CapacidadPorPersonas {
  return { ...CAPACIDAD_POR_DEFECTO };
}

export function normalizarCantidadPersonas(
  valor: number | undefined,
): CantidadPersonas {
  if (typeof valor !== "number" || !Number.isFinite(valor))
    return MIN_PERSONAS_ROL;
  const entero = Math.round(valor);
  if (entero <= MIN_PERSONAS_ROL) return 1;
  if (entero >= MAX_PERSONAS_ROL) return 5;
  return entero as CantidadPersonas;
}

export function extraerValoresInicialesDeGestion(
  rolesGestion: readonly RolGestion[],
): {
  juicioExpertosPlanificacion: number;
  asignacionesPorFase: Record<FaseId, number>;
} {
  const rol =
    rolesGestion.find((item) => item.perfil === "Jefe de Proyecto") ??
    rolesGestion[0];
  const planificacion = rol?.asignaciones.find(
    (item) => item.etapa === "Planificación",
  );
  const juicioExpertosPlanificacion =
    planificacion &&
    Number.isInteger(planificacion.dias) &&
    planificacion.dias >= 0
      ? planificacion.dias
      : DIAS_PLANIFICACION_DEFAULT;

  const asignacionesPorFase = Object.fromEntries(
    FASES.map((fase) => {
      const asignacion = rol?.asignaciones.find(
        (item) => item.etapa === fase.nombre,
      );
      const porcentaje =
        asignacion && porcentajeGestionValido(asignacion.porcentaje)
          ? asignacion.porcentaje
          : fase.asignacionInicial;
      return [fase.id, porcentaje];
    }),
  ) as Record<FaseId, number>;

  return { juicioExpertosPlanificacion, asignacionesPorFase };
}

export function crearEstadoDiasGestionInicial(
  rolesGestion: readonly RolGestion[] = [],
): EstadoDiasGestion {
  const { juicioExpertosPlanificacion, asignacionesPorFase } =
    extraerValoresInicialesDeGestion(rolesGestion);
  return {
    personasPorRol: {},
    capacidades: crearCapacidadesPorDefecto(),
    horasPorJornada: JORNADA_GESTION,
    juicioExpertosPlanificacion,
    asignacionesPorFase,
  };
}

function esCapacidadValida(valor: number | null): valor is number {
  return valor !== null && valor > 0 && Number.isInteger(valor * 10);
}

function esJornadaValida(valor: number | null): valor is number {
  return valor !== null && valor > 0 && valor <= MAX_HORAS_JORNADA;
}

function esJuicioExpertosValido(valor: number | null): valor is number {
  return valor !== null && Number.isSafeInteger(valor) && valor >= 0;
}

export function calcularDiasRol(
  horas: number,
  horasPorJornada: number,
  capacidadEfectiva: number,
): number {
  const divisor = horasPorJornada * capacidadEfectiva;
  const dias = divisor > 0 ? horas / divisor : 0;
  return dias > 0 && Number.isFinite(dias) ? dias : 0;
}

export function validarEstadoDiasGestion(
  estado: EstadoDiasGestion,
): ErroresDiasGestion {
  const errores: ErroresDiasGestion = {
    capacidades: {},
    asignacionesPorFase: {},
  };

  for (const cantidad of CANTIDAD_PERSONAS_OPCIONES) {
    const valor = estado.capacidades[cantidad];
    if (!esCapacidadValida(valor)) {
      errores.capacidades[cantidad] =
        "Debe ser mayor que 0 y tener como máximo un decimal.";
    }
  }

  if (!esJornadaValida(estado.horasPorJornada)) {
    errores.horasPorJornada = `Debe ser mayor a 0 y hasta ${MAX_HORAS_JORNADA} horas.`;
  }

  if (!esJuicioExpertosValido(estado.juicioExpertosPlanificacion)) {
    errores.juicioExpertosPlanificacion =
      "Ingresa un entero mayor o igual a 0.";
  }

  for (const fase of FASES) {
    const pct = estado.asignacionesPorFase[fase.id];
    if (pct === null || !porcentajeGestionValido(pct)) {
      errores.asignacionesPorFase[fase.id] =
        "Ingresa un porcentaje entre 0 y 100.";
    }
  }

  return errores;
}

export function tieneErroresDiasGestion(errores: ErroresDiasGestion): boolean {
  return Boolean(
    errores.horasPorJornada ||
    errores.juicioExpertosPlanificacion ||
    Object.keys(errores.capacidades).length ||
    Object.keys(errores.asignacionesPorFase).length,
  );
}

export function calcularDiasGestion(
  filasHoras: readonly FilaHorasRolFase[],
  estado: EstadoDiasGestion,
): ResultadoDiasGestion {
  const jornada = esJornadaValida(estado.horasPorJornada)
    ? estado.horasPorJornada
    : 0;
  const equipo: FilaEquipoProyecto[] = filasHoras.map(({ rol }) => {
    const personas = normalizarCantidadPersonas(estado.personasPorRol[rol.id]);
    const capacidad = estado.capacidades[personas];
    return {
      rol,
      personas,
      capacidadEfectiva: esCapacidadValida(capacidad) ? capacidad : 0,
    };
  });

  const filasRoles: FilaDiasRol[] = [];
  for (const [indice, { rol, capacidadEfectiva }] of equipo.entries()) {
    const fila = filasHoras[indice];
    if (!fila || rol.disciplina === "gestion") continue;
    const celdas = Object.fromEntries(
      FASES.map(({ id }) => {
        const dias =
          id === "planificacion"
            ? null
            : calcularDiasRol(fila.horas[id], jornada, capacidadEfectiva);
        return [id, { faseId: id, dias, esMayorEsfuerzo: false }];
      }),
    ) as Record<FaseId, CeldaDiaRol>;
    filasRoles.push({ rol, celdas, horasTotales: fila.horasRol ?? 0 });
  }

  const resumenFases: ResumenFaseDias[] = FASES.map(({ id, distribucion }) => {
    const esJuicioExpertos = id === "planificacion";
    const maximo = filasRoles.reduce(
      (max, fila) => Math.max(max, fila.celdas[id].dias ?? 0),
      0,
    );
    for (const fila of filasRoles) {
      const celda = fila.celdas[id];
      celda.esMayorEsfuerzo =
        maximo > 0 &&
        Math.abs((celda.dias ?? 0) - maximo) <= Number.EPSILON * maximo;
    }
    const planificacion = estado.juicioExpertosPlanificacion;
    // Evita sumar un día si el cociente de dos decimales se pasa del entero por un ulp.
    const entero = Math.round(maximo);
    const ajustado =
      Math.abs(maximo - entero) <= Number.EPSILON * maximo ? entero : maximo;
    const dias = esJuicioExpertos
      ? esJuicioExpertosValido(planificacion)
        ? planificacion
        : 0
      : Math.ceil(ajustado);
    return { faseId: id, nombre: distribucion, dias, esJuicioExpertos };
  });

  const filasGestion: FilaGestionFase[] = resumenFases.map(
    ({ faseId, nombre, dias }) => {
      const porcentajeAsignacion = estado.asignacionesPorFase[faseId];
      const horasGestion =
        porcentajeAsignacion !== null &&
        porcentajeGestionValido(porcentajeAsignacion)
          ? horasDeGestion(dias, jornada, porcentajeAsignacion)
          : 0;
      return { faseId, nombre, dias, porcentajeAsignacion, horasGestion };
    },
  );
  return {
    equipo,
    filasRoles,
    resumenFases,
    filasGestion,
    totalDias: resumenFases.reduce((suma, fase) => suma + fase.dias, 0),
    faseMasLarga: resumenFases.reduce<FaseMasLarga | null>(
      (mayor, fase) => (!mayor || fase.dias > mayor.dias ? fase : mayor),
      null,
    ),
    esfuerzoTecnicoHoras: filasRoles.reduce(
      (suma, fila) => suma + fila.horasTotales,
      0,
    ),
    totalHorasGestion: filasGestion.reduce(
      (suma, fase) => suma + fase.horasGestion,
      0,
    ),
  };
}
