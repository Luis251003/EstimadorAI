import { calcularSoporteIto } from "@/utils/calculoSoporteIto";
import { FILAS_RESUMEN, ORDEN_COLUMNAS } from "@/config/resumen";
import type { EstadoEstimacion } from "@/models/Estimacion/EstadoEstimacion";
import type {
  HorasResumen,
  ResumenRow,
  ResumenTotals,
} from "@/models/Resumen/ResumenEstimacion";
import { calcularEstaticos } from "@/utils/calculoEstaticos";
import { resumirFactores } from "@/utils/calculoFactores";
import { sumarRequerimientos } from "@/utils/calculoRequerimientos";
import { totalPorDisciplina } from "@/utils/calculoRiesgos";
import { calcularTesting } from "@/utils/calculoTesting";

function sumarValores(valores: readonly (number | null)[]): number | null {
  let total = 0;
  for (const valor of valores) {
    if (valor === null || !Number.isFinite(valor)) return null;
    total += valor;
  }
  return Number.isFinite(total) ? total : null;
}

export function totalHorasResumen(horas: HorasResumen): number | null {
  return sumarValores(ORDEN_COLUMNAS.map((id) => horas[id]));
}

export function sumarColumnasResumen(
  filas: readonly ResumenRow[],
): ResumenTotals {
  const horas = {
    gestion: sumarValores(filas.map((fila) => fila.horas.gestion)),
    desarrollo: sumarValores(filas.map((fila) => fila.horas.desarrollo)),
    calidad: sumarValores(filas.map((fila) => fila.horas.calidad)),
    ito: sumarValores(filas.map((fila) => fila.horas.ito)),
  };
  const total = totalHorasResumen(horas);
  const porcentaje = (valor: number | null) =>
    total === null || valor === null
      ? null
      : total === 0
        ? 0
        : (valor / total) * 100;
  return {
    horas,
    total,
    porcentajes: {
      gestion: porcentaje(horas.gestion),
      desarrollo: porcentaje(horas.desarrollo),
      calidad: porcentaje(horas.calidad),
      ito: porcentaje(horas.ito),
    },
  };
}

function horasPorDisciplina(asignadas: Partial<HorasResumen>): HorasResumen {
  return { gestion: 0, desarrollo: 0, calidad: 0, ito: 0, ...asignadas };
}

export function calcularResumenEstimacion(estimacion: EstadoEstimacion) {
  const requerimientos = sumarRequerimientos(
    estimacion.requerimientos,
    estimacion.analisis.lenguaje,
  );
  const base =
    requerimientos.cantidad === requerimientos.validos
      ? requerimientos.esfuerzo
      : null;
  const factores =
    base === null ? null : resumirFactores(estimacion.factores, base);
  const testing = calcularTesting(estimacion.actividadesTesting, base).total;
  const estaticos = calcularEstaticos(estimacion.estaticos);
  const origenes: Record<(typeof FILAS_RESUMEN)[number]["id"], HorasResumen> = {
    base: horasPorDisciplina({ desarrollo: base }),
    comunes: horasPorDisciplina({
      desarrollo: factores?.comunes.horasDesarrollo ?? null,
      calidad: factores?.comunes.horasCalidad ?? null,
    }),
    especificos: horasPorDisciplina({
      desarrollo: factores?.especificos.horasDesarrollo ?? null,
      calidad: factores?.especificos.horasCalidad ?? null,
    }),
    testing: horasPorDisciplina({ calidad: testing }),
    estaticos: horasPorDisciplina({
      desarrollo: estaticos.desarrollo,
      calidad: estaticos.calidad,
    }),
    soporteIto: horasPorDisciplina({
      ito: calcularSoporteIto(estimacion.soporteIto).total,
    }),
    riesgos: totalPorDisciplina(estimacion.riesgos),
  };
  const filas: ResumenRow[] = FILAS_RESUMEN.map(({ id, concepto }) => ({
    id,
    concepto,
    horas: origenes[id],
    total: totalHorasResumen(origenes[id]),
  }));
  const totales = sumarColumnasResumen(filas);
  const totalPorFilas = sumarValores(filas.map((fila) => fila.total));
  const consistente =
    totales.total === null || totalPorFilas === null
      ? totales.total === totalPorFilas
      : Math.abs(totales.total - totalPorFilas) <=
        Math.max(1, totales.total) * Number.EPSILON * filas.length;
  return { filas, totales, consistente };
}

export function motivoBloqueoResumen(
  estimacion: EstadoEstimacion,
  resumen: ReturnType<typeof calcularResumenEstimacion>,
): string | null {
  if (estimacion.estadosEtapas.factores !== "completada")
    return "Completa y confirma Factores antes de continuar.";
  if (resumen.totales.total === null || !resumen.consistente)
    return "Revisa las horas de Requerimientos y Factores antes de continuar.";
  return null;
}
