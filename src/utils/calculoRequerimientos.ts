import {
  PLATAFORMAS_REQUERIMIENTOS, // ajusta la ruta: la misma que usa tu servicio
  PRODUCTIVIDAD_POR_LENGUAJE,
  PRODUCTIVIDAD_PROVISIONAL,
  TAMANOS_BASE,
} from "@/config/requerimientos";
import type { EstadoEstimacion } from "@/models/Estimacion/EstadoEstimacion";
import {
  COMPLEJIDADES,
  USABILIDADES,
  type BorradorRequerimiento,
  type Requerimiento,
} from "@/models/Requerimientos/Requerimiento";
import { camposObligatoriosPendientes } from "@/utils/analisisValidation";

export type CampoRequerimiento = keyof BorradorRequerimiento;
type EntradaCalculo = Pick<
  Requerimiento,
  "complejidadCodigo" | "complejidadRequerimiento" | "usabilidad"
>;
export type MedidasRequerimiento = Pick<
  Requerimiento,
  "lenguaje" | "productividad" | "tamanio" | "tamanioTotal" | "esfuerzo"
>;

const CAMPOS_TEXTO = [
  "nombre",
  "descripcion",
  "plataforma",
] as const;

const PLATAFORMAS_VALIDAS: ReadonlySet<string> = new Set(
  PLATAFORMAS_REQUERIMIENTOS,
);

/**
 * Única fuente de las fórmulas: el mapper del agente, el guardado manual y el
 * recálculo por cambio de lenguaje pasan por aquí. Las horas conservan su
 * precisión; el formato aplica los decimales visibles.
 */
export function calcularMedidas(
  entrada: EntradaCalculo,
  lenguaje: string,
): MedidasRequerimiento {
  const lenguajeNormalizado = lenguaje.trim();
  if (!lenguajeNormalizado)
    throw new Error(
      "Declara el lenguaje de programación en Análisis para calcular el esfuerzo.",
    );
  const productividad =
    PRODUCTIVIDAD_POR_LENGUAJE.get(lenguajeNormalizado.toLocaleLowerCase("es")) ??
    PRODUCTIVIDAD_PROVISIONAL;
  if (productividad <= 0)
    throw new Error(
      "La productividad configurada para " +
        lenguajeNormalizado +
        " no es válida.",
    );
  const tamanio =
    TAMANOS_BASE[entrada.complejidadCodigo][entrada.complejidadRequerimiento];
  const tamanioTotal = tamanio * entrada.usabilidad;
  return {
    lenguaje: lenguajeNormalizado,
    productividad,
    tamanio,
    tamanioTotal,
    esfuerzo: tamanioTotal / productividad,
  };
}

export function recalcularRequerimiento(
  requerimiento: Requerimiento,
  lenguaje: string,
): Requerimiento {
  return { ...requerimiento, ...calcularMedidas(requerimiento, lenguaje) };
}

export function validarRequerimiento(
  datos: BorradorRequerimiento,
  plataformaPrevia?: string,
): CampoRequerimiento[] {
  const faltantes: CampoRequerimiento[] = CAMPOS_TEXTO.filter(
    (campo) => !datos[campo].trim(),
  );
  const plataforma = datos.plataforma.trim();
  if (
    plataforma &&
    !PLATAFORMAS_VALIDAS.has(plataforma) &&
    plataforma !== plataformaPrevia
  )
    faltantes.push("plataforma");
  if (!datos.complejidadCodigo || !COMPLEJIDADES.includes(datos.complejidadCodigo))
    faltantes.push("complejidadCodigo");
  if (
    !datos.complejidadRequerimiento ||
    !COMPLEJIDADES.includes(datos.complejidadRequerimiento)
  )
    faltantes.push("complejidadRequerimiento");
  if (!datos.usabilidad || !USABILIDADES.includes(datos.usabilidad))
    faltantes.push("usabilidad");
  return faltantes;
}

export function sumarRequerimientos(requerimientos: readonly Requerimiento[]) {
  return requerimientos.reduce(
    (totales, { tamanio, tamanioTotal, esfuerzo }) => ({
      cantidad: totales.cantidad + 1,
      tamanoBase: totales.tamanoBase + tamanio,
      tamanoTotal: totales.tamanoTotal + tamanioTotal,
      esfuerzo: totales.esfuerzo + esfuerzo,
    }),
    { cantidad: 0, tamanoBase: 0, tamanoTotal: 0, esfuerzo: 0 },
  );
}
export type TotalesRequerimientos = ReturnType<typeof sumarRequerimientos>;

export function motivoBloqueoRequerimientos(
  estimacion: EstadoEstimacion,
): string | null {
  if (!estimacion.requerimientos.length)
    return "Agrega al menos un requerimiento";
  if (!estimacion.analisis.lenguaje.trim())
    return "Completa el lenguaje de programación en Análisis";
  if (camposObligatoriosPendientes(estimacion.analisis).length)
    return "Completa los campos obligatorios de Análisis";
  return null;
}
/**
 * Vista previa para el formulario: `null` mientras el borrador no tenga
 * complejidades, usabilidad o lenguaje con los que calcular.
 */
export function previsualizarMedidas(
  datos: BorradorRequerimiento,
  lenguaje: string,
): MedidasRequerimiento | null {
  const { complejidadCodigo, complejidadRequerimiento, usabilidad } = datos;
  if (
    !complejidadCodigo ||
    !complejidadRequerimiento ||
    !usabilidad ||
    !lenguaje.trim()
  )
    return null;
  return calcularMedidas(
    { complejidadCodigo, complejidadRequerimiento, usabilidad },
    lenguaje,
  );
}