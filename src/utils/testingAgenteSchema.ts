import {
  CRITERIOS_TESTING,
  type EvaluacionTesting,
  type TestingResponseDTO,
} from "@/models/Factores/TestingResponseDTO";
import { calcularTesting } from "@/utils/calculoTesting";
import { isRecord } from "@/utils/isRecord";
import { parsearActividadesTesting } from "@/utils/testingSchema";

const invalida = () =>
  new Error(
    "La respuesta del agente de Testing es incompleta o inconsistente.",
  );
const horas = (n: unknown): n is number =>
  typeof n === "number" && Number.isFinite(n) && n >= 0;
const coincide = (a: number, b: number) =>
  Number.isFinite(a) &&
  Number.isFinite(b) &&
  Math.abs(a - b) <= 1e-9 * Math.max(1, a, b);

function leerCriterios(valor: unknown): TestingResponseDTO["criterios"] {
  if (!isRecord(valor)) throw invalida();
  const criterios = {} as TestingResponseDTO["criterios"];
  for (const clave of CRITERIOS_TESTING) {
    const criterio = valor[clave];
    if (!isRecord(criterio)) throw invalida();
    const { puntaje, evidencia } = criterio;
    if (
      (puntaje !== null &&
        (!horas(puntaje) ||
          !Number.isInteger(puntaje) ||
          puntaje < 1 ||
          puntaje > 5)) ||
      typeof evidencia !== "string" ||
      !evidencia.trim()
    )
      throw invalida();
    criterios[clave] = { puntaje, evidencia };
  }
  return criterios;
}

export function leerRespuestaTesting(
  valor: unknown,
  baseEsperada?: number,
): TestingResponseDTO {
  if (!isRecord(valor)) throw invalida();
  const {
    actividades,
    baseDesarrollo,
    totalHoras,
    puntaje,
    nivel,
    rangoHoras,
    avisos,
  } = valor;
  if (
    !horas(baseDesarrollo) ||
    (baseEsperada !== undefined && !coincide(baseDesarrollo, baseEsperada)) ||
    !horas(totalHoras) ||
    !horas(puntaje) ||
    puntaje < 1 ||
    puntaje > 5 ||
    (nivel !== "muy bajo" &&
      nivel !== "bajo" &&
      nivel !== "medio" &&
      nivel !== "alto" &&
      nivel !== "muy alto") ||
    !Array.isArray(rangoHoras) ||
    rangoHoras.length !== 2 ||
    !horas(rangoHoras[0]) ||
    !horas(rangoHoras[1]) ||
    rangoHoras[0] > totalHoras ||
    rangoHoras[1] < totalHoras ||
    !Array.isArray(avisos) ||
    !avisos.every((aviso: unknown) => typeof aviso === "string") ||
    !Array.isArray(actividades) ||
    actividades.length !== 3
  )
    throw invalida();

  const filas = parsearActividadesTesting(actividades);
  const calculo = calcularTesting(filas, baseDesarrollo);
  if (calculo.total === null || !coincide(calculo.total, totalHoras))
    throw invalida();
  const propuesta = filas.map(
    (fila, indice): TestingResponseDTO["actividades"][number] => {
      const dato: unknown = actividades[indice];
      const esperadas = calculo.filas[indice]?.horas;
      const regresion = fila.id === "f4-regresion";
      if (
        !isRecord(dato) ||
        !horas(dato.horas) ||
        typeof dato.aplica !== "boolean" ||
        fila.origen !== "IA" ||
        !fila.comentario ||
        (!regresion && fila.id !== "f4-uat-1" && fila.id !== "f4-uat-2") ||
        fila.referenciaUat1 !== (fila.id === "f4-uat-1") ||
        fila.metodo !== (regresion ? "fijo" : "desarrollo") ||
        (!dato.aplica &&
          (!regresion || dato.horas !== 0 || fila.parametro !== 0)) ||
        esperadas == null ||
        !coincide(dato.horas, esperadas)
      )
        throw invalida();
      return { ...fila, origen: "IA", aplica: dato.aplica, horas: dato.horas };
    },
  );

  return {
    actividades: propuesta,
    baseDesarrollo,
    totalHoras,
    puntaje,
    nivel,
    criterios: leerCriterios(valor.criterios),
    rangoHoras: [rangoHoras[0], rangoHoras[1]],
    avisos,
  };
}

export function leerEvaluacionTesting(valor: unknown): EvaluacionTesting {
  if (
    !isRecord(valor) ||
    typeof valor.huella !== "string" ||
    !/^[a-f0-9]{64}$/.test(valor.huella)
  )
    throw invalida();
  return {
    huella: valor.huella,
    respuesta: leerRespuestaTesting(valor.respuesta),
  };
}
