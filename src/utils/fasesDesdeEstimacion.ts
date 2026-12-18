import {
  CATEGORIA_POR_FASE_ESTATICA,
  FASES,
  POLITICA_FASES,
} from "@/config/fasesCostos";
import type { EstadoEstimacion } from "@/models/Estimacion/EstadoEstimacion";
import type {
  CeldasPorFase,
  FuentesFases,
  PoliticaFases,
} from "@/models/FasesCostos/FasesCostos";
import { calcularEstaticos } from "@/utils/calculoEstaticos";
import { calcularFasesCostos, sumarPorFase } from "@/utils/calculoFasesCostos";
import { calcularGestion } from "@/utils/calculoGestion";
import { calcularResumenEstimacion } from "@/utils/calculoResumen";
import { calcularRolesCostos } from "@/utils/calculoRolesCostos";

function leerGestion(
  estimacion: EstadoEstimacion,
): ReadonlyMap<string, CeldasPorFase> {
  return new Map(
    estimacion.rolesGestion.map((rol) => [
      rol.perfil,
      Object.fromEntries(
        FASES.map(({ id, nombre }) => [
          id,
          calcularGestion(
            rol.asignaciones.filter(
              (asignacion) => asignacion.etapa === nombre,
            ),
          ).horas,
        ]),
      ) as CeldasPorFase,
    ]),
  );
}

function leerIto(
  estimacion: EstadoEstimacion,
): ReadonlyMap<string, CeldasPorFase> {
  const perfiles = new Map<string, CeldasPorFase>();
  for (const { especialidad, horas } of estimacion.soporteIto) {
    const anterior = perfiles.get(especialidad);
    perfiles.set(
      especialidad,
      anterior ? sumarPorFase([anterior, horas]) : horas,
    );
  }
  return perfiles;
}

export function calcularFasesDesdeEstimacion(
  estimacion: EstadoEstimacion,
  politica: PoliticaFases = POLITICA_FASES,
) {
  const resumen = calcularResumenEstimacion(estimacion).totales;
  const roles = calcularRolesCostos(
    estimacion.rolesCostos,
    resumen.horas,
    resumen.total,
  );
  const estaticos = calcularEstaticos(estimacion.estaticos);
  const cab = estaticos.grupos.get(CATEGORIA_POR_FASE_ESTATICA.cab);
  const pir = estaticos.grupos.get(CATEGORIA_POR_FASE_ESTATICA.pir);
  const fuentes: FuentesFases = {
    gestion: leerGestion(estimacion),
    ito: leerIto(estimacion),
    estaticas: {
      desarrollo: {
        cab: cab ? cab.desarrollo : 0,
        pir: pir ? pir.desarrollo : 0,
      },
      calidad: { cab: cab ? cab.calidad : 0, pir: pir ? pir.calidad : 0 },
    },
    horasResumen: resumen.total,
    rolesValidos:
      roles.distribucionValida &&
      estimacion.estadosEtapas["roles-costos"] === "completada",
    politica,
  };
  const resultado = calcularFasesCostos(
    roles.grupos.flatMap((grupo) => grupo.roles),
    fuentes,
  );
  return {
    ...resultado,
    horasResumen: resumen.total,
    totalesRoles: roles.totales,
  };
}

function insumosFases(estimacion: EstadoEstimacion) {
  return [
    estimacion.analisis.lenguaje,
    estimacion.requerimientos,
    estimacion.factores,
    estimacion.rolesGestion,
    estimacion.actividadesTesting,
    estimacion.estaticos,
    estimacion.soporteIto,
    estimacion.riesgos,
    estimacion.rolesCostos,
  ];
}

export function revisarVigenciaFases(
  original: EstadoEstimacion,
  siguiente: EstadoEstimacion,
): EstadoEstimacion {
  if (original.id !== siguiente.id) return siguiente;
  if (
    JSON.stringify(insumosFases(original)) ===
    JSON.stringify(insumosFases(siguiente))
  )
    return siguiente;
  const estadosEtapas = { ...siguiente.estadosEtapas };
  if (
    original.estadosEtapas["fases-costos"] === "completada" &&
    siguiente.estadosEtapas["fases-costos"] === "completada"
  ) {
    estadosEtapas["fases-costos"] = "desactualizada";
  }
  if (estadosEtapas["dias-gestion"] === "completada")
    estadosEtapas["dias-gestion"] = "desactualizada";
  if (estadosEtapas["estimacion-final"] === "completada")
    estadosEtapas["estimacion-final"] = "desactualizada";
  if (estadosEtapas.cronograma === "completada")
    estadosEtapas.cronograma = "desactualizada";
  if (estadosEtapas["documento-final"] === "completada")
    estadosEtapas["documento-final"] = "desactualizada";
  return { ...siguiente, estadosEtapas };
}
