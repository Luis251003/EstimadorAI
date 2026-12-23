import { ETAPAS_ITO } from "@/config/soporteIto";
import type { DatosPerfilIto, ItoProfile } from "@/models/Factores/SoporteITO/SoporteIto";
import { porFase } from "@/utils/porFase";

export function especialidadIto(nombre: string) {
  return nombre
    .trim()
    .replace(/^(?:Soporte ITO\s*-\s*)+/i, "")
    .trim();
}

export function nombrePerfilIto(especialidad: string) {
  return `Soporte ITO - ${especialidadIto(especialidad)}`;
}

export function totalPerfilIto(horas: DatosPerfilIto["horas"]) {
  return ETAPAS_ITO.reduce((total, { id }) => total + horas[id], 0);
}

export function calcularSoporteIto(perfiles: readonly ItoProfile[]) {
  const filas = perfiles.map((perfil) => ({
    perfil,
    total: totalPerfilIto(perfil.horas),
  }));
  const etapas = porFase((id) =>
    perfiles.reduce((suma, perfil) => suma + perfil.horas[id], 0),
  );
  return { filas, etapas, total: totalPerfilIto(etapas) };
}
