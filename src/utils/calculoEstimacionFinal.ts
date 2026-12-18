import { FASES } from "@/config/fasesCostos";
import type { ResultadoDiasGestion } from "@/models/DiasGestion/DiasGestion";
import type {
  ImporteFinal,
  ResultadoFinal,
  RolFinal,
} from "@/models/EstimacionFinal/EstimacionFinal";
import { porFase, type PorFase } from "@/utils/porFase";
import {
  repartirSaldo,
  type FilaHorasRolFase,
} from "@/utils/calculoFasesHoras";

import { redondearHalfUp } from "@/utils/redondeo";

export function calcularFtes(
  horas: number,
  dias: number,
  jornada: number,
): number {
  const capacidad = dias * jornada;
  return dias > 0 &&
    jornada > 0 &&
    capacidad > 0 &&
    Number.isFinite(horas / capacidad)
    ? horas / capacidad
    : 0;
}

// El origen trabaja con horas continuas. A partir de aquí todos los importes
// son enteros y solo se convierten a horas o soles para los FTE y la presentación.
const decimas = (horas: number) => redondearHalfUp(horas * 10, 0);

// Los porcentajes y tarifas pueden tener parte decimal. Se hace una única
// división entera con redondeo mitad arriba, incluso para tarifas fraccionarias.
function productoRedondeado(
  unidades: number,
  factor: number,
  divisor: number,
): number {
  if (unidades <= 0 || factor <= 0 || !Number.isFinite(factor)) return 0;
  const [mantisa = "0", exponente = "0"] = String(factor).split("e");
  const escala = (mantisa.split(".")[1]?.length ?? 0) - Number(exponente);
  const numerador =
    BigInt(unidades) *
    BigInt(mantisa.replace(".", "")) *
    10n ** BigInt(Math.max(0, -escala));
  const denominador = BigInt(divisor) * 10n ** BigInt(Math.max(0, escala));
  return Number((numerador + denominador / 2n) / denominador);
}

function ajustarFila(
  valores: PorFase<number>,
  objetivo: number,
  pesos: PorFase<number>,
): void {
  let diferencia =
    objetivo - FASES.reduce((suma, { id }) => suma + valores[id], 0);
  // Si el último importe no cubre un ajuste negativo, se continúa hacia atrás.
  for (let i = FASES.length - 1; diferencia !== 0 && i >= 0; i--) {
    const id = FASES[i]!.id;
    if (pesos[id] <= 0) continue;
    const ajuste = Math.max(-valores[id], diferencia);
    valores[id] += ajuste;
    diferencia -= ajuste;
  }
}

function sumar(importes: readonly ImporteFinal[]): ImporteFinal {
  return importes.reduce(
    (total, celda) => ({
      decimas: total.decimas + celda.decimas,
      centavos: total.centavos + celda.centavos,
    }),
    { decimas: 0, centavos: 0 },
  );
}

export function calcularEstimacionFinal(
  origen: readonly FilaHorasRolFase[],
  gestion: ResultadoDiasGestion,
  horasPorJornada: number | null,
): ResultadoFinal {
  const jornada = horasPorJornada ?? 0;
  const dias = porFase(
    (id) => gestion.resumenFases.find((f) => f.faseId === id)?.dias ?? 0,
  );
  const fases = FASES.map(({ id, columna }) => ({
    id,
    columna,
    dias: dias[id],
  }));
  const horasGestion = porFase(
    (id) =>
      gestion.filasGestion.find((f) => f.faseId === id)?.horasGestion ?? 0,
  );
  const unicoGestor =
    origen.filter((fila) => fila.rol.disciplina === "gestion").length === 1;
  let mayor = 0;

  const filas: RolFinal[] = origen.map((fila) => {
    const { rol } = fila;
    const esGestion = rol.disciplina === "gestion";
    const porcentaje = unicoGestor && esGestion ? 100 : rol.porcentaje;
    const totalRol = esGestion
      ? decimas((gestion.totalHorasGestion * porcentaje) / 100)
      : decimas(fila.horasRol ?? 0);
    const horas = esGestion
      ? porFase((id) => decimas((horasGestion[id] * porcentaje) / 100))
      : repartirSaldo(
          totalRol,
          porFase((id) => decimas(fila.estaticos[id])),
          fila.pesos,
          (saldo, peso) => productoRedondeado(saldo, peso, 100),
        );
    const pesos = esGestion ? horasGestion : fila.horas;
    const conReparto = FASES.some(({ id }) => pesos[id] > 0);
    // Si no hay base ITO, las seis fases deben permanecer a cero.
    if (conReparto) ajustarFila(horas, totalRol, pesos);

    const costo = (cantidad: number) =>
      productoRedondeado(cantidad * 10, rol.tarifaPen, 1);
    const costoRol = costo(totalRol);
    const costos = porFase((id) => costo(horas[id]));
    if (conReparto) {
      const hayCentavos = FASES.some(({ id }) => costos[id] > 0);
      ajustarFila(costos, costoRol, hayCentavos ? costos : horas);
    }
    const celdas = porFase((id) => {
      const fte = calcularFtes(horas[id] / 10, dias[id], jornada);
      mayor = Math.max(mayor, fte);
      return { decimas: horas[id], centavos: costos[id], fte, maximo: false };
    });
    return { rol, total: { decimas: totalRol, centavos: costoRol }, celdas };
  });

  if (redondearHalfUp(mayor, 2) > 0) {
    for (const fila of filas) {
      for (const celda of Object.values(fila.celdas)) {
        celda.maximo = Math.abs(celda.fte - mayor) <= Number.EPSILON * mayor;
      }
    }
  }
  const totales = porFase((id) => sumar(filas.map((fila) => fila.celdas[id])));
  const total = sumar(filas.map((fila) => fila.total));
  const distribuidas = sumar(Object.values(totales)).decimas;
  return {
    filas,
    fases,
    porFase: totales,
    total,
    jornada,
    duracion: gestion.totalDias,
    porcentajeAsignado:
      total.decimas > 0 ? (distribuidas * 100) / total.decimas : 0,
  };
}
