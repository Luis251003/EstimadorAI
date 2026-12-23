import { ESPECIALIDADES_ITO } from "@/config/soporteIto";
import type {
  ItoProfile,
  SoporteItoRequest,
} from "@/models/Factores/SoporteITO/SoporteIto";
import { parsearSoporteIto } from "@/utils/factoresDirectosSchema";
import { porFase } from "@/utils/porFase";

export function catalogoSoporteIto(): ItoProfile[] {
  return ESPECIALIDADES_ITO.map((especialidad, indice) => ({
    id: `soporte-ito-${indice}`,
    especialidad,
    esIA: false,
    comentario: "",
    horas: porFase(() => 0),
  }));
}

export function aplicarSoporteIto(
  request: SoporteItoRequest,
  actual: ItoProfile[],
): ItoProfile[] {
  if (request.accion === "agregar") {
    return parsearSoporteIto([
      ...actual,
      { ...request.datos, id: crypto.randomUUID(), esIA: false },
    ]);
  }
  if (!actual.some((item) => item.id === request.id))
    throw new Error("El perfil ya no está disponible.");
  if (request.accion === "eliminar")
    return actual.filter((item) => item.id !== request.id);
  return parsearSoporteIto(
    actual.map((item) =>
      item.id === request.id
        ? { ...request.datos, id: item.id, esIA: item.esIA }
        : item,
    ),
  );
}
