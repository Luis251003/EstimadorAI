import {
  DIAS_POR_SEMANA,
  FASES_CRONOGRAMA,
  SEMANAS_POR_MES,
} from "@/config/cronograma";
import type {
  PhaseConfig,
  PhaseSchedule,
  CronogramaTotals,
} from "@/models/Cronograma/Cronograma";
import type { ResultadoFinal } from "@/models/EstimacionFinal/EstimacionFinal";
import { isRecord } from "@/utils/isRecord";
import { formatearInicioFin } from "@/utils/cronogramaFormatos";
import { redondearHalfUp } from "@/utils/redondeo";

export function parsearCronograma(valor?: unknown): PhaseConfig[] {
  const entradas: unknown[] = Array.isArray(valor) ? valor : [];
  return FASES_CRONOGRAMA.map(({ id }, indice) => {
    const item = entradas.find((f) => isRecord(f) && f.id === id);
    if (!isRecord(item)) return { id, solapamiento: false };
    const inicio = item.inicioManual ?? item.semanaInicioManual;
    const solapamiento =
      indice > 0 && (item.solapamiento ?? item.permiteSolapamiento) === true;
    return typeof inicio === "number" && Number.isFinite(inicio) && inicio >= 1
      ? { id, solapamiento, inicioManual: inicio }
      : { id, solapamiento };
  });
}

export function calcularSemanas(dias: number) {
  return dias / DIAS_POR_SEMANA;
}

// Las semanas interiores están completas. Solo los extremos pueden cubrir menos de media semana.
export function rangoPintado(inicio: number, fin: number) {
  if (fin <= inicio) return {};
  const izquierda = Math.floor(inicio);
  const derecha = Math.ceil(fin) - 1;
  if (izquierda === derecha) return { primera: izquierda, ultima: derecha };
  const inicial = izquierda + 1 - inicio;
  const final = fin - derecha;
  const primera = inicial >= 0.5 ? izquierda : izquierda + 1;
  const ultima = final >= 0.5 ? derecha : derecha - 1;
  if (primera <= ultima) return { primera, ultima };
  const mejor = inicial > final + 1e-9 ? izquierda : derecha;
  return { primera: mejor, ultima: mejor };
}

export function semanasActivas(fila: PhaseSchedule, limite: number) {
  if (!fila.primera || !fila.ultima) return [];
  const primera = fila.primera;
  return Array.from(
    { length: Math.min(limite, fila.ultima) - primera + 1 },
    (_, i) => primera + i,
  );
}

// Los inicios y las duraciones se expresan en décimas exactas de semana.
export function finFase(inicio: number, semanas: number) {
  return (inicio * 10 + semanas * 10) / 10;
}

export function validarInicio(
  texto: string,
  solapamiento: boolean,
  anterior?: PhaseSchedule,
) {
  const inicio = Number(texto);
  if (
    !/^\d+(?:\.\d)?$/.test(texto) ||
    inicio < 1 ||
    !Number.isSafeInteger(inicio * 10)
  ) {
    return "Ingresa una semana de inicio de 1.0 o más con un decimal como máximo.";
  }
  if (!solapamiento && anterior && inicio < anterior.fin) {
    return `No puede iniciar antes de la semana ${formatearInicioFin(anterior.fin)} (fin de ${anterior.nombre}). Activa el solapamiento para permitirlo.`;
  }
  return "";
}

export function calcularFilasCronograma(
  entradas: readonly PhaseConfig[],
  resultado: ResultadoFinal,
) {
  let base = 1;
  const filas = FASES_CRONOGRAMA.map(({ id, nombre, color }): PhaseSchedule => {
    const config = entradas.find((f) => f.id === id);
    const inicio = Math.max(
      config?.solapamiento ? 1 : base,
      config?.inicioManual ?? base,
    );
    const dias = resultado.fases.find((f) => f.id === id)!.dias;
    const semanas = calcularSemanas(dias);
    const fin = finFase(inicio, semanas);
    base = fin;
    const perfiles = resultado.filas
      .map(({ rol, celdas }) => ({
        rol,
        horas: celdas[id].decimas / 10,
        ftes: celdas[id].fte,
      }))
      .filter((p) => p.horas > 0)
      .sort((a, b) => b.ftes - a.ftes);
    const importe = resultado.porFase[id];
    return {
      id,
      nombre,
      color,
      dias,
      semanas,
      inicio,
      fin,
      perfiles,
      esPico: false,
      horas: importe.decimas / 10,
      costo: importe.centavos / 100,
      ftes: perfiles.reduce((suma, p) => suma + p.ftes, 0),
      ...rangoPintado(inicio, fin),
    };
  });
  const maximo = Math.max(...filas.map((f) => f.ftes));
  if (redondearHalfUp(maximo, 2) > 0) {
    for (const fila of filas)
      fila.esPico = Math.abs(fila.ftes - maximo) <= 1e-12;
  }
  return filas;
}

export function calcularTotalesCronograma(
  filas: PhaseSchedule[],
  resultado: ResultadoFinal,
): CronogramaTotals {
  const activas = filas.filter((f) => f.dias > 0);
  const inicio = activas.length ? Math.min(...activas.map((f) => f.inicio)) : 1;
  const fin = activas.length ? Math.max(...activas.map((f) => f.fin)) : inicio;
  const horizonteSemanas = (fin * 10 - inicio * 10) / 10;
  const duracionDias = resultado.duracion;
  const ponderado = filas.reduce((s, f) => s + f.ftes * f.dias, 0);
  return {
    inicio,
    fin,
    horizonteSemanas,
    meses: horizonteSemanas / SEMANAS_POR_MES,
    duracionDias,
    esfuerzoHoras: resultado.total.decimas / 10,
    esfuerzoAsignadoPorcentaje: resultado.porcentajeAsignado,
    ftePromedio: duracionDias ? ponderado / duracionDias : 0,
    pico: filas.reduce<PhaseSchedule | null>(
      (pico, f) => (f.ftes > (pico?.ftes ?? 0) ? f : pico),
      null,
    ),
  };
}
