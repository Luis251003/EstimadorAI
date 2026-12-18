import type { DatosAnalisisResponseDTO } from "@/models/Analisis/DatosAnalisisResponseDTO";
import {
  MODULOS_ANALISIS,
  pendientesPorModulo,
  type ModuloAnalisis,
} from "@/utils/analisisValidation";
export interface ControlModulo {
  expanded: boolean;
  pendingCount: number;
  onToggle: () => void;
}
export type ModulosAbiertos = Record<ModuloAnalisis, boolean>;

export function abiertosIniciales(
  datos: DatosAnalisisResponseDTO,
): ModulosAbiertos {
  const pendientes = pendientesPorModulo(datos);
  const primero = MODULOS_ANALISIS.find((modulo) => pendientes[modulo] > 0);
  return {
    1: primero === 1,
    2: primero === 2,
    3: primero === 3,
    4: primero === 4,
    5: false,
  };
}
export function moduloDelCampo(
  campo: keyof DatosAnalisisResponseDTO,
): ModuloAnalisis {
  if (["nombre", "descripcion", "objetivo", "problema"].includes(campo))
    return 1;
  if (
    ["alcance", "restricciones", "entregables", "exclusiones"].includes(campo)
  )
    return 2;
  if (campo === "necesidades") return 3;
  if (["lenguaje", "frameworks", "basesDatos", "herramientas"].includes(campo))
    return 4;
  return 5;
}
/** Sólo se invoca al confirmar una edición; escribir nunca cambia los acordeones. */
export function siguienteModuloPendiente(
  datos: DatosAnalisisResponseDTO,
  modulo: ModuloAnalisis,
): ModuloAnalisis | undefined {
  const pendientes = pendientesPorModulo(datos);
  return MODULOS_ANALISIS.find(
    (candidato) => candidato > modulo && pendientes[candidato] > 0,
  );
}
export function debeAvanzarModulo(
  antes: number,
  despues: number,
  modulo: ModuloAnalisis,
  navegacionManual: boolean,
): boolean {
  return modulo !== 5 && !navegacionManual && antes > 0 && despues === 0;
}
