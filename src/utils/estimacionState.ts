import type { EstadoDiasGestion } from "@/models/DiasGestion/DiasGestion";
import {
  crearEstadoDiasGestionInicial,
  tieneErroresDiasGestion,
  validarEstadoDiasGestion,
} from "@/utils/calculoDiasGestion";
import type {
  DatosAnalisisResponseDTO,
  NecesidadFuncional,
} from "@/models/Analisis/DatosAnalisisResponseDTO";
import type {
  EstadoEstimacion,
  EstadoEtapa,
} from "@/models/Estimacion/EstadoEstimacion";
import { ETAPA_IDS, type EtapaId } from "@/models/Estimacion/EtapaId";
import type { GeneracionRequerimientosSnapshot } from "@/models/Requerimientos/GeneracionRequerimientosSnapshot";
import type { DatosFactor, Factor } from "@/models/Factores/Factor";
import type { RolGestion } from "@/models/Factores/Gestion";
import type { ActividadTesting } from "@/models/Factores/Testing";
import type { Estaticos } from "@/models/Factores/Estaticos";
import type { ItoProfile } from "@/models/Factores/SoporteIto";
import type { RiskFactor } from "@/models/Factores/Riesgos";
import type { RolPerfil } from "@/models/RolesCostos/RolesCostos";
import {
  calcularRolesCostos,
  motivoBloqueoRoles,
} from "@/utils/calculoRolesCostos";
import { tieneHorasRiesgo, totalPorDisciplina } from "@/utils/calculoRiesgos";
import { calcularGestion } from "@/utils/calculoGestion";
import { calcularTesting } from "@/utils/calculoTesting";
import { calcularEstaticos } from "@/utils/calculoEstaticos";
import { calcularSoporteIto } from "@/utils/calculoSoporteIto";
import {
  calcularResumenEstimacion,
  motivoBloqueoResumen,
} from "@/utils/calculoResumen";
import {
  obtenerBaseFactores,
  resumirFactores,
  validarFactor,
} from "@/utils/calculoFactores";
import {
  camposObligatoriosPendientes,
  crearAnalisisVacio,
} from "@/utils/analisisValidation";
import {
  calcularMedidas,
  motivoBloqueoRequerimientos,
  recalcularRequerimiento,
  sumarRequerimientos,
  validarRequerimiento,
} from "@/utils/calculoRequerimientos";
import type {
  BorradorRequerimiento,
  Requerimiento,
} from "@/models/Requerimientos/Requerimiento";
import { parsearCronograma } from "@/utils/cronograma";
import type { PhaseConfig } from "@/models/Cronograma/Cronograma";
import type { ExportSelection } from "@/models/DocumentoFinal/DocumentoFinal";
import type { MatrizDistribucion } from "@/models/FasesCostos/FasesCostos";
import { obtenerHorasPorRolYFase } from "@/utils/calculoFasesHoras";

export function clonarEstimacion(
  estimacion: EstadoEstimacion,
): EstadoEstimacion {
  return structuredClone(estimacion);
}
export function crearEstadosEtapas(): Record<EtapaId, EstadoEtapa> {
  return Object.fromEntries(
    ETAPA_IDS.map((id) => [id, id === "analisis" ? "pendiente" : "bloqueada"]),
  ) as Record<EtapaId, EstadoEtapa>;
}
export function crearEstimacionVacia(): EstadoEstimacion {
  return {
    id: crypto.randomUUID(),
    analisis: crearAnalisisVacio(),
    etapaActual: "analisis",
    estadosEtapas: crearEstadosEtapas(),
    extraidos: [],
    requerimientos: [],
    proximoCodigoRequerimiento: 1,
    factores: [],
    factoresInicializados: false,
    rolesGestion: [],
    gestionInicializada: false,
    actividadesTesting: [],
    testingInicializado: false,
    estaticos: { categorias: [], factores: [] },
    estaticosInicializados: false,
    soporteIto: [],
    soporteItoInicializado: false,
    riesgos: [],
    riesgosInicializados: false,
    diasGestion: crearEstadoDiasGestionInicial(),
    pestanaDiasGestion: "dias",
    rolesCostos: [],
    rolesCostosInicializados: false,
    cronograma: parsearCronograma(),
    documentoObservaciones: "",
    documentoSeleccion: {
      resumen: true,
      perfiles: true,
      cronograma: true,
      supuestos: true,
    },
    documentoFinalizado: false,
    matrizDistribucionFases: {},
    matrizDistribucionInicializada: true,
  };
}
export function analisisIguales(
  uno: DatosAnalisisResponseDTO,
  otro: DatosAnalisisResponseDTO,
): boolean {
  const contenido = (analisis: DatosAnalisisResponseDTO): unknown[] => [
    analisis.nombre,
    analisis.descripcion,
    analisis.objetivo,
    analisis.problema,
    analisis.alcance,
    analisis.restricciones,
    analisis.entregables,
    analisis.exclusiones,
    analisis.necesidades.map((n) => [
      n.id,
      n.nombre,
      n.detalle,
      n.entregables,
      n.aplicaciones,
      n.criterios,
    ]),
    analisis.lenguaje,
    analisis.frameworks,
    analisis.basesDatos,
    analisis.herramientas,
    analisis.integraciones,
    analisis.riesgos,
    analisis.observaciones,
    analisis.requisitosNoFuncionales,
  ];
  return JSON.stringify(contenido(uno)) === JSON.stringify(contenido(otro));
}
/** La navegación y la validación visual no ensucian el borrador. */
export function tieneCambiosSinGuardar(
  actual: EstadoEstimacion,
  guardada: EstadoEstimacion,
): boolean {
  return (
    !analisisIguales(actual.analisis, guardada.analisis) ||
    JSON.stringify(actual.estadosEtapas) !==
      JSON.stringify(guardada.estadosEtapas) ||
    JSON.stringify(actual.extraidos) !== JSON.stringify(guardada.extraidos) ||
    JSON.stringify(actual.requerimientos) !==
      JSON.stringify(guardada.requerimientos) ||
    actual.proximoCodigoRequerimiento !== guardada.proximoCodigoRequerimiento ||
    JSON.stringify(actual.factores) !== JSON.stringify(guardada.factores) ||
    actual.factoresInicializados !== guardada.factoresInicializados ||
    JSON.stringify(actual.rolesGestion) !==
      JSON.stringify(guardada.rolesGestion) ||
    actual.gestionInicializada !== guardada.gestionInicializada ||
    JSON.stringify(actual.actividadesTesting) !==
      JSON.stringify(guardada.actividadesTesting) ||
    actual.testingInicializado !== guardada.testingInicializado ||
    JSON.stringify(actual.evaluacionTesting) !==
      JSON.stringify(guardada.evaluacionTesting) ||
    JSON.stringify(actual.estaticos) !== JSON.stringify(guardada.estaticos) ||
    actual.estaticosInicializados !== guardada.estaticosInicializados ||
    JSON.stringify(actual.soporteIto) !== JSON.stringify(guardada.soporteIto) ||
    actual.soporteItoInicializado !== guardada.soporteItoInicializado ||
    JSON.stringify(actual.riesgos) !== JSON.stringify(guardada.riesgos) ||
    actual.riesgosInicializados !== guardada.riesgosInicializados ||
    JSON.stringify(actual.rolesCostos) !==
      JSON.stringify(guardada.rolesCostos) ||
    actual.rolesCostosInicializados !== guardada.rolesCostosInicializados ||
    JSON.stringify(actual.diasGestion) !==
      JSON.stringify(guardada.diasGestion) ||
    JSON.stringify(actual.cronograma) !== JSON.stringify(guardada.cronograma) ||
    actual.documentoObservaciones !== guardada.documentoObservaciones ||
    JSON.stringify(actual.documentoSeleccion) !==
      JSON.stringify(guardada.documentoSeleccion) ||
    actual.documentoFinalizado !== guardada.documentoFinalizado ||
    JSON.stringify(actual.matrizDistribucionFases) !==
      JSON.stringify(guardada.matrizDistribucionFases) ||
    actual.matrizDistribucionInicializada !==
      guardada.matrizDistribucionInicializada
  );
}
export function puedeAccederEtapa(
  estimacion: EstadoEstimacion,
  etapa: EtapaId,
): boolean {
  if (etapa === "analisis") return true;
  if (
    (estimacion.evaluacionTesting ||
      estimacion.actividadesTesting.length > 0) &&
    !estimacion.testingInicializado &&
    etapa !== "requerimientos" &&
    etapa !== "factores"
  )
    return false;
  const etapas = estimacion.estadosEtapas;
  if (
    (etapa === "estimacion-final" ||
      etapa === "cronograma" ||
      etapa === "documento-final") &&
    (etapas["fases-costos"] !== "completada" ||
      etapas["dias-gestion"] !== "completada")
  )
    return false;
  if (
    (etapa === "cronograma" || etapa === "documento-final") &&
    etapas["estimacion-final"] !== "completada"
  )
    return false;
  if (etapa === "documento-final" && etapas.cronograma !== "completada")
    return false;
  const estado = etapas[etapa];
  if (estado === "bloqueada") return false;
  if (estado === "completada" || estado === "desactualizada") return true;
  if (etapa === "requerimientos") return true; // Incluye el estado vacío después de eliminar el último.
  if (
    etapa === "roles-costos" &&
    estimacion.estadosEtapas.resumen === "desactualizada"
  )
    return true;
  if (
    etapa === "fases-costos" &&
    estimacion.estadosEtapas["roles-costos"] === "desactualizada"
  )
    return true;
  const anterior = ETAPA_IDS[ETAPA_IDS.indexOf(etapa) - 1];
  return Boolean(
    anterior && estimacion.estadosEtapas[anterior] === "completada",
  );
}
function invalidarPosteriores(
  estados: Record<EtapaId, EstadoEtapa>,
  desde: EtapaId,
  afectaEsfuerzo: boolean,
): Record<EtapaId, EstadoEtapa> {
  const resultado = { ...estados };
  const inicio = ETAPA_IDS.indexOf(desde) + 1;
  const inicioPlanificacion = ETAPA_IDS.indexOf("roles-costos");
  const planificacionHabilitada = estados["roles-costos"] !== "bloqueada";
  const fin =
    inicio < inicioPlanificacion && planificacionHabilitada
      ? inicioPlanificacion
      : ETAPA_IDS.length;
  for (const id of ETAPA_IDS.slice(inicio, fin)) {
    if (resultado[id] === "completada" || resultado[id] === "desactualizada") {
      if (afectaEsfuerzo) resultado[id] = "desactualizada";
    } else resultado[id] = "bloqueada";
  }
  if (afectaEsfuerzo && resultado["documento-final"] === "completada") {
    resultado["documento-final"] = "desactualizada";
  }
  return resultado;
}
export function normalizarEstimacion(
  estimacion: EstadoEstimacion,
): EstadoEstimacion {
  const copia = clonarEstimacion(estimacion);
  if (
    !copia.matrizDistribucionFases ||
    typeof copia.matrizDistribucionFases !== "object"
  ) {
    copia.matrizDistribucionFases = {};
  }
  copia.matrizDistribucionInicializada =
    copia.matrizDistribucionInicializada !== false;
  copia.documentoObservaciones =
    typeof copia.documentoObservaciones === "string"
      ? copia.documentoObservaciones
      : "";
  copia.documentoSeleccion =
    copia.documentoSeleccion && typeof copia.documentoSeleccion === "object"
      ? {
          resumen: copia.documentoSeleccion.resumen !== false,
          perfiles: copia.documentoSeleccion.perfiles !== false,
          cronograma: copia.documentoSeleccion.cronograma !== false,
          supuestos: copia.documentoSeleccion.supuestos !== false,
        }
      : { resumen: true, perfiles: true, cronograma: true, supuestos: true };
  copia.documentoFinalizado = copia.documentoFinalizado === true;
  copia.cronograma = parsearCronograma(copia.cronograma);
  copia.riesgos = copia.riesgos.filter((riesgo) =>
    tieneHorasRiesgo(riesgo.horas),
  );
  copia.proximoCodigoRequerimiento = Math.max(
    copia.proximoCodigoRequerimiento,
    siguienteCodigoDisponible(copia.requerimientos),
  );
  if (
    camposObligatoriosPendientes(copia.analisis).length &&
    copia.estadosEtapas.analisis === "completada"
  ) {
    copia.estadosEtapas.analisis = "pendiente";
    if (copia.estadosEtapas.requerimientos !== "bloqueada")
      copia.estadosEtapas.requerimientos = "desactualizada";
    copia.estadosEtapas = invalidarPosteriores(
      copia.estadosEtapas,
      "requerimientos",
      true,
    );
  }
  if (
    copia.estadosEtapas.requerimientos === "completada" &&
    motivoBloqueoRequerimientos(copia)
  ) {
    copia.estadosEtapas.requerimientos = "pendiente";
    copia.estadosEtapas = invalidarPosteriores(
      copia.estadosEtapas,
      "requerimientos",
      true,
    );
  }
  if (!puedeAccederEtapa(copia, copia.etapaActual))
    copia.etapaActual = "analisis";
  return copia;
}
function valorDeCampo(
  analisis: DatosAnalisisResponseDTO,
  ruta: string,
): unknown {
  if (!ruta.startsWith("necesidades."))
    return analisis[ruta as keyof DatosAnalisisResponseDTO];
  const partes = ruta.split("."),
    id = partes[1],
    campo = partes[2];
  if (!id || !campo || partes.length !== 3) return undefined;
  return analisis.necesidades.find((item) => item.id === id)?.[
    campo as keyof NecesidadFuncional
  ];
}
export function conservarProcedencia(
  anterior: DatosAnalisisResponseDTO,
  siguiente: DatosAnalisisResponseDTO,
  extraidos: string[],
): string[] {
  return extraidos.filter(
    (ruta) =>
      valorDeCampo(siguiente, ruta) !== undefined &&
      JSON.stringify(valorDeCampo(anterior, ruta)) ===
        JSON.stringify(valorDeCampo(siguiente, ruta)),
  );
}

/** Cambiar el lenguaje cambia la productividad. Si queda vacío se conservan los valores y la etapa sigue bloqueada. */
function recalcularPorLenguaje(
  requerimientos: Requerimiento[],
  lenguaje: string,
): Requerimiento[] {
  const normalizado = lenguaje.trim();
  if (
    !normalizado ||
    requerimientos.every((item) => item.lenguaje === normalizado)
  )
    return requerimientos;
  return requerimientos.map((item) =>
    recalcularRequerimiento(item, normalizado),
  );
}

export function editarAnalisis(
  estimacion: EstadoEstimacion,
  analisis: DatosAnalisisResponseDTO,
): EstadoEstimacion {
  if (analisisIguales(estimacion.analisis, analisis)) return estimacion;
  const estados = { ...estimacion.estadosEtapas };
  if (
    estados.analisis !== "completada" ||
    camposObligatoriosPendientes(analisis).length
  )
    estados.analisis = "pendiente";
  if (estados.requerimientos !== "bloqueada")
    estados.requerimientos = "desactualizada";
  const estadosEtapas = invalidarPosteriores(estados, "requerimientos", true);
  return {
    ...estimacion,
    analisis: structuredClone(analisis),
    requerimientos: recalcularPorLenguaje(
      estimacion.requerimientos,
      analisis.lenguaje,
    ),
    etapaActual: "analisis",
    estadosEtapas,
    extraidos: conservarProcedencia(
      estimacion.analisis,
      analisis,
      estimacion.extraidos,
    ),
  };
}
export function codigoRequerimiento(numero: number): string {
  return "REQ-" + String(numero).padStart(3, "0");
}
export function siguienteCodigoDisponible(
  requerimientos: readonly Requerimiento[],
): number {
  return requerimientos.reduce((siguiente, item) => {
    const coincidencia = /^(?:REQ|RF)-(\d+)$/.exec(item.codigo);
    return Math.max(siguiente, coincidencia ? Number(coincidencia[1]) + 1 : 1);
  }, 1);
}

/** El estado siguiente sólo se confirma después de que el servicio lo persista. */
export function guardarRequerimientoEnEstimacion(
  estimacion: EstadoEstimacion,
  datos: BorradorRequerimiento,
  id?: string,
): { estimacion: EstadoEstimacion; requerimiento: Requerimiento } {
  const existente = id
    ? estimacion.requerimientos.find((item) => item.id === id)
    : undefined;
  if (id && !existente)
    throw new Error("El requerimiento ya no está disponible.");
  const { complejidadCodigo, complejidadRequerimiento, usabilidad } = datos;
  if (
    !complejidadCodigo ||
    !complejidadRequerimiento ||
    !usabilidad ||
    validarRequerimiento(datos, existente?.plataforma).length
  )
    throw new Error("Completa los campos obligatorios del requerimiento.");
  const plataforma = datos.plataforma.trim();

  const edicion = {
    nombre: datos.nombre.trim(),
    descripcion: datos.descripcion.trim(),
    plataforma,
    comentario: datos.comentario.trim() || null,
    complejidadCodigo,
    complejidadRequerimiento,
    usabilidad,
  };
  const medidas = calcularMedidas(edicion, estimacion.analisis.lenguaje);
  const requerimiento: Requerimiento = existente
    ? { ...existente, ...edicion, ...medidas }
    : {
        ...edicion,
        ...medidas,
        id: crypto.randomUUID(),
        codigo: codigoRequerimiento(estimacion.proximoCodigoRequerimiento),
        necesidadId: null,
        origen: "Manual",
      };
  const requerimientos = existente
    ? estimacion.requerimientos.map((item) =>
        item.id === id ? requerimiento : item,
      )
    : [...estimacion.requerimientos, requerimiento];
  const siguiente = actualizarListaRequerimientos(estimacion, requerimientos);
  return {
    estimacion: existente
      ? siguiente
      : {
          ...siguiente,
          proximoCodigoRequerimiento: estimacion.proximoCodigoRequerimiento + 1,
        },
    requerimiento,
  };
}

function actualizarListaRequerimientos(
  estimacion: EstadoEstimacion,
  requerimientos: Requerimiento[],
): EstadoEstimacion {
  const cambioEsfuerzo =
    sumarRequerimientos(estimacion.requerimientos).esfuerzo !==
    sumarRequerimientos(requerimientos).esfuerzo;
  const estados = { ...estimacion.estadosEtapas };
  if (estados.requerimientos !== "desactualizada")
    estados.requerimientos = "pendiente";
  return {
    ...estimacion,
    requerimientos,
    estadosEtapas: invalidarPosteriores(
      estados,
      "requerimientos",
      cambioEsfuerzo,
    ),
  };
}

export function eliminarRequerimientoEnEstimacion(
  estimacion: EstadoEstimacion,
  id: string,
): EstadoEstimacion {
  if (!estimacion.requerimientos.some((item) => item.id === id))
    throw new Error("El requerimiento ya no está disponible.");
  return actualizarListaRequerimientos(
    estimacion,
    estimacion.requerimientos.filter((item) => item.id !== id),
  );
}

export function confirmarRequerimientos(
  estimacion: EstadoEstimacion,
): EstadoEstimacion | null {
  if (motivoBloqueoRequerimientos(estimacion)) return null;
  const estados = {
    ...estimacion.estadosEtapas,
    analisis: "completada" as const,
    requerimientos: "completada" as const,
  };
  if (estados.factores === "bloqueada") estados.factores = "pendiente";
  return { ...estimacion, estadosEtapas: estados, etapaActual: "factores" };
}

export function aplicarGeneracion(
  estimacion: EstadoEstimacion,
  respuesta: readonly Requerimiento[],
  snapshot: GeneracionRequerimientosSnapshot,
): EstadoEstimacion | null {
  if (
    estimacion.id !== snapshot.estimacionId ||
    !analisisIguales(estimacion.analisis, snapshot.analisis) ||
    camposObligatoriosPendientes(estimacion.analisis).length
  )
    return null;
  const necesidades = new Set(
    estimacion.analisis.necesidades.map((necesidad) => necesidad.id),
  );
  if (
    respuesta.some(
      (item) => item.necesidadId !== null && !necesidades.has(item.necesidadId),
    )
  )
    throw new Error(
      "La respuesta incluye una asociación a una necesidad que no pertenece al análisis vigente.",
    );

  // La numeración continúa desde el contador de la estimación, no desde los códigos del agente.
  const asignados = respuesta.map((item, index) => ({
    ...item,
    codigo: codigoRequerimiento(estimacion.proximoCodigoRequerimiento + index),
  }));
  const siguiente = actualizarListaRequerimientos(estimacion, asignados);
  return {
    ...siguiente,
    estadosEtapas: {
      ...siguiente.estadosEtapas,
      analisis: "completada",
      requerimientos: "pendiente",
    },
    etapaActual: "requerimientos",
    proximoCodigoRequerimiento:
      estimacion.proximoCodigoRequerimiento + asignados.length,
  };
}

function actualizarListaFactores(
  estimacion: EstadoEstimacion,
  factores: Factor[],
): EstadoEstimacion {
  const base = obtenerBaseFactores(estimacion);
  const anterior = resumirFactores(estimacion.factores, base),
    posterior = resumirFactores(factores, base);
  const afectaTotales = JSON.stringify(anterior) !== JSON.stringify(posterior);
  const estados = { ...estimacion.estadosEtapas };
  if (estados.factores !== "desactualizada") estados.factores = "pendiente";
  return {
    ...estimacion,
    factores,
    factoresInicializados: true,
    estadosEtapas: invalidarPosteriores(estados, "factores", afectaTotales),
  };
}

/** Sólo se aplica una vez: una lista vacía inicializada también es una decisión válida. */
export function inicializarFactoresEnEstimacion(
  estimacion: EstadoEstimacion,
  factores: readonly Factor[],
): EstadoEstimacion {
  if (estimacion.factoresInicializados) return estimacion;
  // TODO: confirmar el texto de error técnico con el backend.
  if (
    factores.some((factor) => validarFactor(factor).length) ||
    new Set(factores.map((factor) => factor.id)).size !== factores.length
  )
    throw new Error("La propuesta de factores contiene datos inválidos.");
  return actualizarListaFactores(estimacion, structuredClone([...factores]));
}

/** Propone un snapshot; el Context lo confirma sólo cuando el servicio termina el guardado. */
export function guardarFactorEnEstimacion(
  estimacion: EstadoEstimacion,
  datos: DatosFactor,
  id?: string,
): { estimacion: EstadoEstimacion; factor: Factor } {
  // TODO: confirmar textos de validación y de elemento no disponible.
  if (validarFactor(datos).length)
    throw new Error(
      "Revisa los campos obligatorios y la distribución del factor.",
    );
  const existente = id
    ? estimacion.factores.find((factor) => factor.id === id)
    : undefined;
  if (id && !existente) throw new Error("El factor ya no está disponible.");
  if (existente && existente.grupo !== datos.grupo)
    throw new Error("El grupo de un factor existente no se puede modificar.");
  const normalizados: DatosFactor = {
    ...datos,
    nombre: datos.nombre.trim(),
    descripcion: datos.descripcion.trim(),
    comentario: datos.comentario.trim(),
  };
  const factor: Factor = existente
    ? { ...structuredClone(existente), ...normalizados }
    : { ...normalizados, id: crypto.randomUUID(), origen: "Manual" };
  const factores = existente
    ? estimacion.factores.map((actual) =>
        actual.id === id ? factor : structuredClone(actual),
      )
    : [...structuredClone(estimacion.factores), factor];
  return { estimacion: actualizarListaFactores(estimacion, factores), factor };
}

export function eliminarFactorEnEstimacion(
  estimacion: EstadoEstimacion,
  id: string,
): EstadoEstimacion {
  // TODO: confirmar el texto del error técnico de elemento no disponible.
  if (!estimacion.factores.some((factor) => factor.id === id))
    throw new Error("El factor ya no está disponible.");
  return actualizarListaFactores(
    estimacion,
    estimacion.factores
      .filter((factor) => factor.id !== id)
      .map((factor) => structuredClone(factor)),
  );
}

export function actualizarGestionEnEstimacion(
  estimacion: EstadoEstimacion,
  rolesGestion: RolGestion[],
): EstadoEstimacion {
  const anterior = calcularGestion(
    estimacion.rolesGestion.flatMap((rol) => rol.asignaciones),
  );
  const siguiente = calcularGestion(
    rolesGestion.flatMap((rol) => rol.asignaciones),
  );
  const estados = { ...estimacion.estadosEtapas };
  const cambioTotales =
    anterior.dias !== siguiente.dias || anterior.horas !== siguiente.horas;
  if (cambioTotales && estados.factores !== "desactualizada")
    estados.factores = "pendiente";
  return {
    ...estimacion,
    rolesGestion,
    gestionInicializada: true,
    diasGestion:
      estimacion.estadosEtapas["dias-gestion"] === "bloqueada"
        ? crearEstadoDiasGestionInicial(rolesGestion)
        : estimacion.diasGestion,
    estadosEtapas: cambioTotales
      ? invalidarPosteriores(estados, "factores", true)
      : estados,
  };
}

export function actualizarTestingEnEstimacion(
  estimacion: EstadoEstimacion,
  actividadesTesting: ActividadTesting[],
): EstadoEstimacion {
  const base = obtenerBaseFactores(estimacion);
  const anterior = calcularTesting(estimacion.actividadesTesting, base).total;
  const siguiente = calcularTesting(actividadesTesting, base).total;
  const cambioTotales = anterior !== siguiente;
  const estados = { ...estimacion.estadosEtapas };
  if (cambioTotales && estados.factores !== "desactualizada")
    estados.factores = "pendiente";
  return {
    ...estimacion,
    actividadesTesting,
    testingInicializado: true,
    estadosEtapas: cambioTotales
      ? invalidarPosteriores(estados, "factores", true)
      : estados,
  };
}

function revisarEsfuerzo(
  estado: EstadoEstimacion,
  cambio: boolean,
): EstadoEstimacion {
  if (!cambio) return estado;
  const estados = { ...estado.estadosEtapas };
  if (estados.factores !== "desactualizada") estados.factores = "pendiente";
  return {
    ...estado,
    estadosEtapas: invalidarPosteriores(estados, "factores", true),
  };
}

export function actualizarEstaticosEnEstimacion(
  estado: EstadoEstimacion,
  estaticos: Estaticos,
) {
  const antes = calcularEstaticos(estado.estaticos);
  const despues = calcularEstaticos(estaticos);
  return revisarEsfuerzo(
    { ...estado, estaticos, estaticosInicializados: true },
    antes.desarrollo !== despues.desarrollo ||
      antes.calidad !== despues.calidad,
  );
}

export function actualizarSoporteItoEnEstimacion(
  estado: EstadoEstimacion,
  soporteIto: ItoProfile[],
) {
  const antes = calcularSoporteIto(estado.soporteIto);
  const despues = calcularSoporteIto(soporteIto);
  return revisarEsfuerzo(
    { ...estado, soporteIto, soporteItoInicializado: true },
    JSON.stringify(antes.etapas) !== JSON.stringify(despues.etapas),
  );
}

export function actualizarRiesgosEnEstimacion(
  estimacion: EstadoEstimacion,
  riesgos: RiskFactor[],
): EstadoEstimacion {
  const anterior = totalPorDisciplina(estimacion.riesgos);
  const siguiente = totalPorDisciplina(riesgos);
  const cambio = JSON.stringify(anterior) !== JSON.stringify(siguiente);
  const estados = { ...estimacion.estadosEtapas };
  if (cambio && estados.factores !== "desactualizada")
    estados.factores = "pendiente";
  return {
    ...estimacion,
    riesgos,
    riesgosInicializados: true,
    estadosEtapas: cambio
      ? invalidarPosteriores(estados, "factores", true)
      : estados,
  };
}

export function confirmarFactores(
  estimacion: EstadoEstimacion,
): EstadoEstimacion {
  // TODO: confirmar el texto de bloqueo cuando se vuelve a una etapa desactualizada.
  if (
    estimacion.estadosEtapas.requerimientos !== "completada" ||
    motivoBloqueoRequerimientos(estimacion)
  )
    throw new Error("Completa y confirma Requerimientos antes de continuar.");
  if (
    !estimacion.factoresInicializados ||
    estimacion.factores.some((factor) => validarFactor(factor).length)
  )
    throw new Error(
      "Espera a que se carguen los factores y revisa sus campos.",
    );
  const estados = {
    ...estimacion.estadosEtapas,
    factores: "completada" as const,
  };
  if (estados.resumen === "bloqueada") estados.resumen = "pendiente";
  return { ...estimacion, estadosEtapas: estados, etapaActual: "resumen" };
}

export function confirmarResumen(
  estimacion: EstadoEstimacion,
): EstadoEstimacion {
  const motivo = motivoBloqueoResumen(
    estimacion,
    calcularResumenEstimacion(estimacion),
  );
  if (motivo) throw new Error(motivo);
  const estadosEtapas = {
    ...estimacion.estadosEtapas,
    resumen: "completada" as const,
  };
  if (estadosEtapas["roles-costos"] === "bloqueada")
    estadosEtapas["roles-costos"] = "pendiente";
  return { ...estimacion, estadosEtapas, etapaActual: "roles-costos" };
}

export function actualizarRolesCostosEnEstimacion(
  estimacion: EstadoEstimacion,
  roles: RolPerfil[],
): EstadoEstimacion {
  const estadosEtapas = { ...estimacion.estadosEtapas };
  if (
    estadosEtapas["roles-costos"] === "completada" &&
    JSON.stringify(estimacion.rolesCostos) !== JSON.stringify(roles)
  ) {
    estadosEtapas["roles-costos"] = "desactualizada";
    if (estadosEtapas["documento-final"] === "completada")
      estadosEtapas["documento-final"] = "desactualizada";
  }
  return {
    ...estimacion,
    rolesCostos: roles,
    rolesCostosInicializados: true,
    estadosEtapas,
  };
}

export function confirmarRolesCostos(
  estimacion: EstadoEstimacion,
): EstadoEstimacion {
  if (!puedeAccederEtapa(estimacion, "roles-costos"))
    throw new Error("Confirma Resumen antes de continuar.");
  const { totales } = calcularResumenEstimacion(estimacion);
  const motivo = motivoBloqueoRoles(
    calcularRolesCostos(estimacion.rolesCostos, totales.horas, totales.total),
  );
  if (motivo) throw new Error(motivo);
  const estadosEtapas = {
    ...estimacion.estadosEtapas,
    "roles-costos": "completada" as const,
  };
  if (estadosEtapas["fases-costos"] === "bloqueada")
    estadosEtapas["fases-costos"] = "pendiente";
  return { ...estimacion, estadosEtapas, etapaActual: "fases-costos" };
}

export function actualizarMatrizDistribucion(
  estimacion: EstadoEstimacion,
  matriz: MatrizDistribucion,
): EstadoEstimacion {
  const estadosEtapas = { ...estimacion.estadosEtapas };
  if (
    estadosEtapas["fases-costos"] === "completada" &&
    JSON.stringify(estimacion.matrizDistribucionFases) !==
      JSON.stringify(matriz)
  ) {
    estadosEtapas["fases-costos"] = "desactualizada";
    if (estadosEtapas["dias-gestion"] === "completada")
      estadosEtapas["dias-gestion"] = "desactualizada";
    if (estadosEtapas["estimacion-final"] === "completada")
      estadosEtapas["estimacion-final"] = "desactualizada";
    if (estadosEtapas.cronograma === "completada")
      estadosEtapas.cronograma = "desactualizada";
    if (estadosEtapas["documento-final"] === "completada")
      estadosEtapas["documento-final"] = "desactualizada";
  }
  return {
    ...estimacion,
    matrizDistribucionFases: matriz,
    matrizDistribucionInicializada: true,
    estadosEtapas,
  };
}

export function confirmarFasesCostos(
  estimacion: EstadoEstimacion,
): EstadoEstimacion {
  if (obtenerHorasPorRolYFase(estimacion).some((fila) => !fila.valida)) {
    throw new Error(
      "Cada rol de Desarrollo o Calidad con horas debe sumar 100%.",
    );
  }
  const estadosEtapas = {
    ...estimacion.estadosEtapas,
    "fases-costos": "completada" as const,
  };
  if (estadosEtapas["dias-gestion"] === "bloqueada")
    estadosEtapas["dias-gestion"] = "pendiente";
  return {
    ...estimacion,
    estadosEtapas,
    etapaActual: "dias-gestion",
    pestanaDiasGestion: "dias",
  };
}

export function actualizarDiasGestionEnEstimacion(
  estimacion: EstadoEstimacion,
  diasGestion: EstadoDiasGestion,
): EstadoEstimacion {
  if (JSON.stringify(estimacion.diasGestion) === JSON.stringify(diasGestion))
    return estimacion;
  const estadosEtapas = invalidarPosteriores(
    estimacion.estadosEtapas,
    "dias-gestion",
    true,
  );
  if (estadosEtapas["dias-gestion"] === "completada")
    estadosEtapas["dias-gestion"] = "desactualizada";
  return { ...estimacion, diasGestion, estadosEtapas };
}

export function confirmarDiasGestion(
  estimacion: EstadoEstimacion,
): EstadoEstimacion {
  if (
    !puedeAccederEtapa(estimacion, "dias-gestion") ||
    estimacion.estadosEtapas["fases-costos"] !== "completada"
  ) {
    throw new Error("Confirma Fases y horas antes de continuar.");
  }
  if (
    tieneErroresDiasGestion(validarEstadoDiasGestion(estimacion.diasGestion))
  ) {
    throw new Error("Revisa los campos de Días y Gestión antes de continuar.");
  }
  const estadosEtapas = {
    ...estimacion.estadosEtapas,
    "dias-gestion": "completada" as const,
  };
  if (estadosEtapas["estimacion-final"] === "bloqueada")
    estadosEtapas["estimacion-final"] = "pendiente";
  return { ...estimacion, estadosEtapas, etapaActual: "estimacion-final" };
}

export function confirmarEstimacionFinal(
  estimacion: EstadoEstimacion,
): EstadoEstimacion {
  if (!puedeAccederEtapa(estimacion, "estimacion-final")) {
    throw new Error("Confirma Días y Gestión antes de continuar.");
  }
  const estadosEtapas = {
    ...estimacion.estadosEtapas,
    "estimacion-final": "completada" as const,
  };
  if (estadosEtapas.cronograma === "bloqueada")
    estadosEtapas.cronograma = "pendiente";
  return { ...estimacion, estadosEtapas, etapaActual: "cronograma" };
}

export function actualizarCronogramaEnEstimacion(
  estimacion: EstadoEstimacion,
  entradas: readonly PhaseConfig[],
): EstadoEstimacion {
  const estadosEtapas = { ...estimacion.estadosEtapas };
  if (
    estadosEtapas.cronograma === "completada" &&
    JSON.stringify(estimacion.cronograma) !== JSON.stringify(entradas)
  ) {
    estadosEtapas.cronograma = "desactualizada";
  }
  if (
    estadosEtapas["documento-final"] === "completada" &&
    JSON.stringify(estimacion.cronograma) !== JSON.stringify(entradas)
  ) {
    estadosEtapas["documento-final"] = "desactualizada";
  }
  return {
    ...estimacion,
    cronograma: entradas.map((entrada) => ({ ...entrada })),
    estadosEtapas,
  };
}

export function confirmarCronograma(
  estimacion: EstadoEstimacion,
): EstadoEstimacion {
  if (!puedeAccederEtapa(estimacion, "cronograma")) {
    throw new Error("Confirma Estimación Final antes de continuar.");
  }
  const estadosEtapas = {
    ...estimacion.estadosEtapas,
    cronograma: "completada" as const,
  };
  if (estadosEtapas["documento-final"] === "bloqueada")
    estadosEtapas["documento-final"] = "pendiente";
  return { ...estimacion, estadosEtapas, etapaActual: "documento-final" };
}

export function actualizarDocumentoEnEstimacion(
  estimacion: EstadoEstimacion,
  observaciones: string,
  seleccion: ExportSelection,
): EstadoEstimacion {
  const estadosEtapas = { ...estimacion.estadosEtapas };
  if (
    estimacion.estadosEtapas["documento-final"] === "completada" &&
    (estimacion.documentoObservaciones !== observaciones ||
      JSON.stringify(estimacion.documentoSeleccion) !==
        JSON.stringify(seleccion))
  ) {
    estadosEtapas["documento-final"] = "desactualizada";
  }
  return {
    ...estimacion,
    documentoObservaciones: observaciones,
    documentoSeleccion: { ...seleccion },
    documentoFinalizado: false,
    estadosEtapas,
  };
}

export function confirmarDocumentoFinal(
  estimacion: EstadoEstimacion,
): EstadoEstimacion {
  if (!puedeAccederEtapa(estimacion, "documento-final")) {
    throw new Error("Completa Cronograma antes de finalizar el documento.");
  }
  return {
    ...estimacion,
    documentoFinalizado: true,
    estadosEtapas: {
      ...estimacion.estadosEtapas,
      "documento-final": "completada",
    },
    etapaActual: "documento-final",
  };
}
