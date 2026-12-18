import { PORCENTAJE_BASE_MAXIMO } from "@/config/factores";
import type {
  DatosFactor,
  Factor,
  GrupoFactor,
} from "@/models/Factores/Factor";
import type { EstadoEstimacion } from "@/models/Estimacion/EstadoEstimacion";
import { sumarRequerimientos } from "@/utils/calculoRequerimientos";

export type CampoFactor = keyof DatosFactor;
export interface CalculoFactor {
  valorHoras: number;
  horasDesarrollo: number;
  horasCalidad: number;
}
export interface TotalFactores extends CalculoFactor {
  porcentajeBase: number;
}
export interface ResumenFactores {
  comunes: TotalFactores;
  especificos: TotalFactores;
  esfuerzoFactores: number;
  esfuerzoAcumulado: number;
}

export { redondear1Decimal } from "@/utils/redondeo";
export function validarFactor(datos: DatosFactor): CampoFactor[] {
  const invalidos: CampoFactor[] = [];
  if (datos.grupo !== "comunes" && datos.grupo !== "especificos")
    invalidos.push("grupo");
  if (!datos.nombre.trim()) invalidos.push("nombre");
  if (
    !Number.isFinite(datos.porcentajeBase) ||
    datos.porcentajeBase < 0 ||
    datos.porcentajeBase > PORCENTAJE_BASE_MAXIMO
  )
    invalidos.push("porcentajeBase");
  if (!porcentajeEquipoValido(datos.porcentajeDesarrollo))
    invalidos.push("porcentajeDesarrollo");
  if (!porcentajeEquipoValido(datos.porcentajeCalidad))
    invalidos.push("porcentajeCalidad");
  if (
    porcentajeEquipoValido(datos.porcentajeDesarrollo) &&
    porcentajeEquipoValido(datos.porcentajeCalidad) &&
    !sumaDistribucionValida(datos.porcentajeDesarrollo, datos.porcentajeCalidad)
  ) {
    invalidos.push("porcentajeDesarrollo", "porcentajeCalidad");
  }
  return invalidos;
}
export const porcentajeEquipoValido = (valor: number): boolean =>
  Number.isFinite(valor) && valor >= 0 && valor <= 100;
export const sumaDistribucionValida = (
  desarrollo: number,
  calidad: number,
): boolean => Math.abs(desarrollo + calidad - 100) <= Number.EPSILON * 100;
/** El Word no fija redondeo en Factores. Se conservan las cifras intermedias y solo se redondea para mostrar. */
export function calcularFactor(
  datos: DatosFactor,
  base: number,
): CalculoFactor | null {
  if (validarFactor(datos).length || !Number.isFinite(base) || base < 0)
    return null;
  const valorHoras = (base * datos.porcentajeBase) / 100;
  const horasDesarrollo = (valorHoras * datos.porcentajeDesarrollo) / 100;
  const horasCalidad = (valorHoras * datos.porcentajeCalidad) / 100;
  return { valorHoras, horasDesarrollo, horasCalidad };
}
export function resumirFactores(
  factores: readonly Factor[],
  base: number,
): ResumenFactores {
  const totales: Record<GrupoFactor, TotalFactores> = {
    comunes: {
      porcentajeBase: 0,
      valorHoras: 0,
      horasDesarrollo: 0,
      horasCalidad: 0,
    },
    especificos: {
      porcentajeBase: 0,
      valorHoras: 0,
      horasDesarrollo: 0,
      horasCalidad: 0,
    },
  };
  for (const factor of factores) {
    const calculo = calcularFactor(factor, base);
    if (!calculo) continue;
    const grupo = totales[factor.grupo];
    grupo.porcentajeBase += factor.porcentajeBase;
    grupo.valorHoras += calculo.valorHoras;
    grupo.horasDesarrollo += calculo.horasDesarrollo;
    grupo.horasCalidad += calculo.horasCalidad;
  }
  const esfuerzoFactores =
    totales.comunes.valorHoras + totales.especificos.valorHoras;
  return {
    ...totales,
    esfuerzoFactores,
    esfuerzoAcumulado: base + esfuerzoFactores,
  };
}
/** La base es heredada: no se copia en el estado ni en el DTO de Factores. */
export function obtenerBaseFactores(
  estimacion: Pick<EstadoEstimacion, "requerimientos" | "analisis">,
): number {
  return sumarRequerimientos(
    estimacion.requerimientos,
    estimacion.analisis.lenguaje,
  ).esfuerzo;
}
