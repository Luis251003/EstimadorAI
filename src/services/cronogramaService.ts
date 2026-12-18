import type { PhaseSchedule } from "@/models/Cronograma/Cronograma";
import type { FilaEquipoProyecto } from "@/models/DiasGestion/DiasGestion";
import { FASES_CRONOGRAMA } from "@/config/cronograma";
import { formatearHoras } from "@/utils/formatosEstimacion";
import { formatearFtes } from "@/utils/cronogramaFormatos";

interface Recomendacion {
  recomendarCapacidad(
    fase: PhaseSchedule,
    equipo: FilaEquipoProyecto[],
    jornada: number,
  ): string;
}

const simulador: Recomendacion = {
  recomendarCapacidad(fase, equipo, jornada) {
    const principal = fase.perfiles[0];
    const corto = FASES_CRONOGRAMA.find((item) => item.id === fase.id)!.corto;
    const periodo = `${corto} en ${fase.dias} días hábiles`;
    if (principal && jornada > 0) {
      const n =
        equipo.find((item) => item.rol.id === principal.rol.id)?.personas ?? 1;
      if (principal.ftes > n) {
        const nombre = principal.rol.nombre;
        const dias = Math.round(principal.horas / (jornada * n));
        return `Para cubrir ${formatearHoras(principal.horas)} de ${periodo} se requieren ${formatearFtes(principal.ftes)} de ${nombre} en paralelo. Si el cliente dispone de máximo ${n} ${n === 1 ? "persona" : "personas"} en el rol ${nombre}, se sugiere ampliar esta fase a ${dias} días hábiles.`;
      }
    }
    return `El equipo disponible cubre las ${formatearHoras(fase.horas)} de ${periodo} (capacidad requerida: ${formatearFtes(fase.ftes)}).`;
  },
};

export function crearServicioCronograma(agente?: Recomendacion): Recomendacion {
  return import.meta.env.VITE_USAR_AGENTE_CAPACIDAD === "true" && agente
    ? agente
    : simulador;
}

export const cronogramaService = crearServicioCronograma();
