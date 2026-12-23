import type {
  DatosFactor,
  Factor,
  GrupoFactor,
} from "@/models/Factores/Factor";
import { DISTRIBUCION_SUGERIDA } from "@/config/factores";
export { porcentajeEquipoValido } from "@/utils/calculoFactores";

export const NOMBRES_GRUPO_FACTOR: Record<GrupoFactor, string> = {
  comunes: "Factores Comunes",
  especificos: "Factores Específicos",
};
export interface FormularioFactor {
  grupo: GrupoFactor;
  nombre: string;
  descripcion: string;
  porcentajeBase: string;
  porcentajeDesarrollo: string;
  porcentajeCalidad: string;
  comentario: string;
}
export function crearFormularioFactor(
  grupo: GrupoFactor,
  factor?: Factor,
): FormularioFactor {
  return {
    grupo: factor?.grupo ?? grupo,
    nombre: factor?.nombre ?? "",
    descripcion: factor?.descripcion ?? "",
    porcentajeBase: factor ? String(factor.porcentajeBase) : "",
    porcentajeDesarrollo: String(
      factor?.porcentajeDesarrollo ?? DISTRIBUCION_SUGERIDA.desarrollo,
    ),
    porcentajeCalidad: String(
      factor?.porcentajeCalidad ?? DISTRIBUCION_SUGERIDA.calidad,
    ),
    comentario: factor?.comentario ?? "",
  };
}

export function datosFactorFormulario(
  formulario: FormularioFactor,
): DatosFactor {
  const numero = (valor: string): number =>
    valor.trim() === "" ? Number.NaN : Number(valor);
  return {
    grupo: formulario.grupo,
    nombre: formulario.nombre,
    descripcion: formulario.descripcion,
    porcentajeBase: numero(formulario.porcentajeBase),
    porcentajeDesarrollo: numero(formulario.porcentajeDesarrollo),
    porcentajeCalidad: numero(formulario.porcentajeCalidad),
    comentario: formulario.comentario,
  };
}

export function factorFormularioModificado(
  actual: FormularioFactor,
  inicial: FormularioFactor,
): boolean {
  const datos = datosFactorFormulario(actual),
    anteriores = datosFactorFormulario(inicial);
  return (Object.keys(anteriores) as (keyof DatosFactor)[]).some(
    (campo) => !Object.is(datos[campo], anteriores[campo]),
  );
}
