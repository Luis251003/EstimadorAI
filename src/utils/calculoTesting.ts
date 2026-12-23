import { MAX_PORCENTAJE_TESTING, METODOS_TESTING } from "@/config/testing";
import type {
  ActividadTesting,
  MetodoTesting,
} from "@/models/Factores/Testing/Testing";

export function esMetodoTesting(valor: unknown): valor is MetodoTesting {
  return typeof valor === "string" && Object.hasOwn(METODOS_TESTING, valor);
}

export function parametroTestingValido(
  metodo: MetodoTesting,
  valor: number,
): boolean {
  return (
    esMetodoTesting(metodo) &&
    Number.isFinite(valor) &&
    valor >= 0 &&
    (metodo === "fijo" || valor <= MAX_PORCENTAJE_TESTING)
  );
}

type DatosCalculo = Pick<
  ActividadTesting,
  "id" | "metodo" | "parametro" | "referenciaUat1"
>;

export function calcularTesting(
  actividades: readonly DatosCalculo[],
  baseDesarrollo: number | null,
  previo: number | null = null,
) {
  function calcularFila(actividad: DatosCalculo, base: number | null) {
    const { metodo, parametro, id } = actividad;
    let horas: number | null = null;
    if (parametroTestingValido(metodo, parametro)) {
      if (metodo === "fijo") horas = parametro;
      else if (base !== null && Number.isFinite(base) && base >= 0)
        horas = base * (parametro / 100);
    }
    return { id, horas, base };
  }

  const referencia = actividades.find((actividad) => actividad.referenciaUat1);
  const uat1 =
    referencia && referencia.metodo !== "uat1"
      ? calcularFila(
          referencia,
          referencia.metodo === "desarrollo" ? baseDesarrollo : null,
        )
      : null;
  const filas = actividades.map((actividad) => {
    if (uat1 && actividad === referencia) return uat1;
    const base =
      actividad.metodo === "desarrollo"
        ? baseDesarrollo
        : actividad.metodo === "uat1" && !actividad.referenciaUat1
          ? (uat1?.horas ?? null)
          : null;
    return calcularFila(actividad, base);
  });
  const total = filas.every((fila) => fila.horas !== null)
    ? filas.reduce((suma, fila) => suma + (fila.horas ?? 0), 0)
    : null;
  const acumulado = total === null || previo === null ? null : previo + total;
  return { filas, total, acumulado };
}

export type FilaCalculadaTesting = ReturnType<
  typeof calcularTesting
>["filas"][number];
