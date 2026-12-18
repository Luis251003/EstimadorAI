import { parsearDiasGestion } from "@/utils/diasGestionSchema";
import type {
  DatosAnalisisResponseDTO,
  NecesidadFuncional,
} from "@/models/Analisis/DatosAnalisisResponseDTO";
import type { Borrador } from "@/models/Borradores/Borrador";
import type {
  GuardarBorradorResponse,
  ListarBorradoresResponse,
} from "@/models/Borradores/BorradorResponse";
import type {
  EstadoEstimacion,
  EstadoEtapa,
} from "@/models/Estimacion/EstadoEstimacion";
import { ETAPA_IDS, type EtapaId } from "@/models/Estimacion/EtapaId";
import { isRecord } from "@/utils/isRecord";
import { parsearRequerimientos } from "@/utils/requerimientosSchema";
import { parsearFactores } from "@/utils/factoresSchema";
import { parsearRolesGestion } from "@/utils/gestionSchema";
import { parsearActividadesTesting } from "@/utils/testingSchema";
import { leerEvaluacionTesting } from "@/utils/testingAgenteSchema";
import { leerFactoresDirectos } from "@/utils/factoresDirectosSchema";
import { parsearRiesgos } from "@/utils/riesgosSchema";
import { parsearRolesCostos } from "@/utils/rolesCostosSchema";
import {
  crearEstadosEtapas,
  siguienteCodigoDisponible,
} from "@/utils/estimacionState";
import { FASES } from "@/config/fasesCostos";

import { parsearCronograma } from "@/utils/cronograma";
import type { MatrizDistribucion } from "@/models/FasesCostos/FasesCostos";

const errorFormato = (): Error =>
  new Error("El formato del borrador no es válido.");

export class ErrorSeccionBorrador extends Error {
  readonly seccion: string;
  constructor(seccion: string, causa: unknown) {
    super(causa instanceof Error ? causa.message : errorFormato().message, {
      cause: causa,
    });
    this.seccion = seccion;
  }
}

function leerSeccion<T>(nombre: string, leer: () => T): T {
  try {
    return leer();
  } catch (causa) {
    throw new ErrorSeccionBorrador(nombre, causa);
  }
}

function leerTexto(valor: unknown): string {
  if (typeof valor !== "string") throw errorFormato();
  return valor;
}

function leerId(valor: unknown): string {
  const id = leerTexto(valor);
  if (!id.trim()) throw errorFormato();
  return id;
}

function leerLista(valor: unknown): string[] {
  if (!Array.isArray(valor)) throw errorFormato();
  return valor.map((item: unknown) => leerTexto(item));
}

function leerEtapa(valor: unknown): EtapaId {
  if (valor === "estaticos-ito") return "factores";
  if (valor === "gestion") return "dias-gestion";
  if (typeof valor !== "string" || !ETAPA_IDS.some((etapa) => etapa === valor))
    throw errorFormato();
  return valor as EtapaId;
}

function leerNecesidad(valor: unknown): NecesidadFuncional {
  if (!isRecord(valor)) throw errorFormato();
  return {
    id: leerId(valor.id),
    nombre: leerTexto(valor.nombre),
    detalle: leerTexto(valor.detalle),
    entregables: leerLista(valor.entregables),
    aplicaciones: leerLista(valor.aplicaciones),
    criterios: leerLista(valor.criterios ?? valor.criteriosAceptacion),
  };
}

function leerRequisitosNoFuncionales(valor: unknown): string[] {
  if (valor === undefined) return [];
  if (Array.isArray(valor)) return leerLista(valor);
  if (typeof valor === "string") {
    return valor
      .split(/\r?\n/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  throw errorFormato();
}

function leerAnalisis(valor: unknown): DatosAnalisisResponseDTO {
  if (!isRecord(valor) || !Array.isArray(valor.necesidades))
    throw errorFormato();
  const necesidades = valor.necesidades.map((item: unknown) =>
    leerNecesidad(item),
  );
  if (new Set(necesidades.map((item) => item.id)).size !== necesidades.length)
    throw errorFormato();
  return {
    nombre: leerTexto(valor.nombre),
    descripcion: leerTexto(valor.descripcion),
    objetivo: leerTexto(valor.objetivo),
    problema: leerTexto(valor.problema),
    alcance: leerTexto(valor.alcance),
    restricciones: leerLista(valor.restricciones),
    entregables: leerLista(valor.entregables),
    exclusiones: leerLista(valor.exclusiones),
    necesidades,
    requisitosNoFuncionales: leerRequisitosNoFuncionales(
      valor.requisitosNoFuncionales,
    ),
    lenguaje: leerTexto(valor.lenguaje),
    frameworks: leerLista(valor.frameworks),
    basesDatos: leerLista(valor.basesDatos),
    herramientas: leerLista(valor.herramientas),
    integraciones: leerLista(valor.integraciones),
    riesgos: leerLista(valor.riesgos),
    observaciones: leerTexto(valor.observaciones),
  };
}

function parsearMatrizDistribucion(
  valor: unknown,
): Record<string, Record<string, number>> {
  if (valor === undefined) return {};
  if (!isRecord(valor)) throw errorFormato();
  const resultado: Record<string, Record<string, number>> = {};
  for (const [rolId, fila] of Object.entries(valor)) {
    if (!leerId(rolId) || !isRecord(fila)) throw errorFormato();
    const porcentajes: Record<string, number> = {};
    for (const fase of FASES) {
      const valorPorcentaje = fila[fase.id];
      if (
        typeof valorPorcentaje !== "number" ||
        !Number.isFinite(valorPorcentaje) ||
        valorPorcentaje < 0 ||
        valorPorcentaje > 100
      )
        throw errorFormato();
      porcentajes[fase.id] = valorPorcentaje;
    }
    resultado[rolId] = porcentajes;
  }
  return resultado;
}

function parsearSeleccionDocumento(valor: unknown) {
  const predeterminada = {
    resumen: true,
    perfiles: true,
    cronograma: true,
    supuestos: true,
  };
  if (valor === undefined) return predeterminada;
  if (!isRecord(valor)) throw errorFormato();
  if (
    !["resumen", "perfiles", "cronograma", "supuestos"].every(
      (id) => typeof valor[id] === "boolean",
    )
  )
    throw errorFormato();
  return {
    resumen: valor.resumen as boolean,
    perfiles: valor.perfiles as boolean,
    cronograma: valor.cronograma as boolean,
    supuestos: valor.supuestos as boolean,
  };
}

/** Reconstruye solo los campos del contrato; nunca conserva archivos ni objetos de UI. */
export function parsearEstadoEstimacion(valor: unknown): EstadoEstimacion {
  if (!isRecord(valor)) throw errorFormato();
  const estadosEtapas = crearEstadosEtapas();
  if (isRecord(valor.estadosEtapas)) {
    for (const etapa of ETAPA_IDS) {
      const estado = valor.estadosEtapas[etapa];
      if (estado === undefined) continue;
      if (
        estado !== "bloqueada" &&
        estado !== "pendiente" &&
        estado !== "completada" &&
        estado !== "desactualizada"
      )
        throw errorFormato();
      estadosEtapas[etapa] = estado as EstadoEtapa;
    }
  } else if (Array.isArray(valor.etapasCompletadas)) {
    // Compatibilidad con borradores anteriores: el mapa es la única fuente tras leerlos.
    for (const etapa of valor.etapasCompletadas)
      estadosEtapas[leerEtapa(etapa)] = "completada";
    if (
      estadosEtapas.analisis === "completada" &&
      estadosEtapas.requerimientos === "bloqueada"
    )
      estadosEtapas.requerimientos = "pendiente";
  } else throw errorFormato();
  const requerimientos =
    valor.requerimientos === undefined
      ? []
      : leerSeccion("Requerimientos", () =>
          parsearRequerimientos(valor.requerimientos),
        );
  const contador = valor.proximoCodigoRequerimiento;
  if (
    contador !== undefined &&
    (typeof contador !== "number" ||
      !Number.isSafeInteger(contador) ||
      contador < 1)
  )
    throw errorFormato();
  const factores =
    valor.factores === undefined
      ? []
      : leerSeccion("Factores", () => parsearFactores(valor.factores));
  if (
    valor.factoresInicializados !== undefined &&
    typeof valor.factoresInicializados !== "boolean"
  )
    throw errorFormato();
  const rolesGestion =
    valor.rolesGestion === undefined
      ? []
      : leerSeccion("Gestión", () => parsearRolesGestion(valor.rolesGestion));
  if (
    valor.gestionInicializada !== undefined &&
    typeof valor.gestionInicializada !== "boolean"
  )
    throw errorFormato();
  const actividadesTesting =
    valor.actividadesTesting === undefined
      ? []
      : leerSeccion("Testing", () =>
          parsearActividadesTesting(valor.actividadesTesting),
        );
  if (
    valor.testingInicializado !== undefined &&
    typeof valor.testingInicializado !== "boolean"
  )
    throw errorFormato();
  const directos = leerSeccion("Estáticos y Soporte ITO", () =>
    leerFactoresDirectos(valor),
  );
  const riesgos =
    valor.riesgos === undefined
      ? []
      : leerSeccion("Riesgos", () => parsearRiesgos(valor.riesgos));
  if (
    valor.riesgosInicializados !== undefined &&
    typeof valor.riesgosInicializados !== "boolean"
  )
    throw errorFormato();
  const rolesCostos =
    valor.rolesCostos === undefined
      ? []
      : leerSeccion("Roles y Tarifa", () =>
          parsearRolesCostos(valor.rolesCostos),
        );
  if (
    valor.rolesCostosInicializados !== undefined &&
    typeof valor.rolesCostosInicializados !== "boolean"
  )
    throw errorFormato();
  const cronograma = parsearCronograma(valor.cronograma);
  const documentoObservaciones =
    valor.documentoObservaciones === undefined
      ? ""
      : leerTexto(valor.documentoObservaciones);
  const documentoSeleccion = leerSeccion("Documento final", () =>
    parsearSeleccionDocumento(valor.documentoSeleccion),
  );
  if (
    valor.documentoFinalizado !== undefined &&
    typeof valor.documentoFinalizado !== "boolean"
  )
    throw errorFormato();
  const matrizDistribucionFases = leerSeccion("Fases y horas", () =>
    parsearMatrizDistribucion(valor.matrizDistribucionFases),
  );
  if (
    valor.matrizDistribucionInicializada !== undefined &&
    typeof valor.matrizDistribucionInicializada !== "boolean"
  )
    throw errorFormato();
  const heredada = valor.etapaActual === "gestion";
  const diasGestion = leerSeccion("Días y Gestión", () =>
    parsearDiasGestion(valor.diasGestion, rolesGestion),
  );
  let etapaActual = leerSeccion("Etapa guardada", () =>
    leerEtapa(valor.etapaActual),
  );
  // Los borradores anteriores no confirmaron la duración, aunque ya tengan un cronograma.
  if (heredada || valor.diasGestion === undefined) {
    const conFases = estadosEtapas["fases-costos"] === "completada";
    estadosEtapas["dias-gestion"] = conFases
      ? "pendiente"
      : heredada
        ? "desactualizada"
        : "bloqueada";
    if (heredada && estadosEtapas["fases-costos"] === "bloqueada")
      estadosEtapas["fases-costos"] = "pendiente";
    if (etapaActual === "cronograma" || etapaActual === "documento-final") {
      etapaActual = conFases ? "dias-gestion" : "fases-costos";
    }
    estadosEtapas.cronograma = "bloqueada";
    estadosEtapas["documento-final"] = "bloqueada";
  }
  // Una estimación de nueve pasos puede traer fechas y un documento ya cerrado.
  // Conserva sus datos, pero exige revisar el consolidado antes de volver a abrirlos.
  const puedeConsolidar =
    estadosEtapas["dias-gestion"] === "completada" &&
    estadosEtapas["fases-costos"] === "completada";
  if (!puedeConsolidar) estadosEtapas["estimacion-final"] = "bloqueada";
  else if (estadosEtapas["estimacion-final"] === "bloqueada")
    estadosEtapas["estimacion-final"] = "pendiente";
  const consolidada = estadosEtapas["estimacion-final"] === "completada";
  if (!consolidada) {
    estadosEtapas.cronograma = "bloqueada";
    estadosEtapas["documento-final"] = "bloqueada";
    if (
      etapaActual === "cronograma" ||
      etapaActual === "documento-final" ||
      etapaActual === "estimacion-final"
    ) {
      etapaActual = puedeConsolidar
        ? "estimacion-final"
        : estadosEtapas["fases-costos"] === "completada"
          ? "dias-gestion"
          : "fases-costos";
    }
  }
  return {
    id: leerId(valor.id),
    analisis: leerSeccion("Análisis", () => leerAnalisis(valor.analisis)),
    etapaActual,
    diasGestion,
    pestanaDiasGestion:
      heredada || valor.pestanaDiasGestion === "gestion" ? "gestion" : "dias",
    estadosEtapas,
    extraidos: leerLista(valor.extraidos),
    // Los borradores anteriores a la generación mantienen sus datos y empiezan sin resultados.
    requerimientos,
    proximoCodigoRequerimiento: Math.max(
      typeof contador === "number" ? contador : 1,
      siguienteCodigoDisponible(requerimientos),
    ),
    factores,
    factoresInicializados: valor.factoresInicializados === true,
    rolesGestion,
    gestionInicializada:
      valor.gestionInicializada === true || rolesGestion.length > 0,
    actividadesTesting,
    ...(valor.evaluacionTesting === undefined
      ? {}
      : {
          evaluacionTesting: leerSeccion("Testing", () =>
            leerEvaluacionTesting(valor.evaluacionTesting),
          ),
        }),
    testingInicializado:
      valor.testingInicializado ?? actividadesTesting.length > 0,
    ...directos,
    riesgos,
    riesgosInicializados:
      valor.riesgosInicializados === true || riesgos.length > 0,
    rolesCostos,
    rolesCostosInicializados:
      valor.rolesCostosInicializados === true || rolesCostos.length > 0,
    cronograma,
    documentoObservaciones,
    documentoSeleccion,
    documentoFinalizado: consolidada && valor.documentoFinalizado === true,
    matrizDistribucionFases:
      matrizDistribucionFases as unknown as MatrizDistribucion,
    matrizDistribucionInicializada:
      valor.matrizDistribucionInicializada === true ||
      valor.matrizDistribucionFases !== undefined,
  };
}

export function parsearBorrador(valor: unknown): Borrador {
  if (!isRecord(valor)) throw errorFormato();
  const id = leerId(valor.id);
  const actualizadoEn = leerTexto(valor.actualizadoEn);
  if (!Number.isFinite(Date.parse(actualizadoEn))) throw errorFormato();
  const estimacion = parsearEstadoEstimacion(valor.estimacion);
  if (estimacion.id !== id) throw errorFormato();
  return { id, nombre: leerTexto(valor.nombre), actualizadoEn, estimacion };
}

export function parsearListarBorradoresResponse(
  valor: unknown,
): ListarBorradoresResponse {
  if (!isRecord(valor) || !Array.isArray(valor.borradores))
    throw errorFormato();
  const borradores = valor.borradores.map((item: unknown) =>
    parsearBorrador(item),
  );
  if (new Set(borradores.map((item) => item.id)).size !== borradores.length)
    throw errorFormato();
  return { borradores };
}

export function parsearGuardarBorradorResponse(
  valor: unknown,
): GuardarBorradorResponse {
  if (!isRecord(valor)) throw errorFormato();
  return { borrador: parsearBorrador(valor.borrador) };
}

export function leerRegistrosLocales(valor: unknown): unknown[] {
  if (
    !isRecord(valor) ||
    valor.version !== 1 ||
    !Array.isArray(valor.borradores)
  )
    throw errorFormato();
  return valor.borradores;
}

export function parsearAlmacenBorradores(valor: unknown): Borrador[] {
  return parsearListarBorradoresResponse({
    borradores: leerRegistrosLocales(valor),
  }).borradores;
}
