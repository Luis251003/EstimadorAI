import { historialService } from "@/services/historialService";
import type { DocumentoFinal } from "@/models/DocumentoFinal/DocumentoFinal";
import type {
  EstadoDiasGestion,
  PestanaDiasGestion,
  ResultadoDiasGestion,
} from "@/models/DiasGestion/DiasGestion";
import { calcularDiasGestion } from "@/utils/calculoDiasGestion";
import {
  obtenerHorasPorRolYFase,
  type FilaHorasRolFase,
} from "@/utils/calculoFasesHoras";
import { actualizarDiasGestionEnEstimacion } from "@/utils/estimacionState";
import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { DatosAnalisisResponseDTO } from "@/models/Analisis/DatosAnalisisResponseDTO";
import type { ExtraccionResponse } from "@/models/Analisis/ExtraccionResponse";
import type { Borrador } from "@/models/Borradores/Borrador";
import type { EstadoEstimacion } from "@/models/Estimacion/EstadoEstimacion";
import type { EtapaId } from "@/models/Estimacion/EtapaId";
import type { GeneracionRequerimientosSnapshot } from "@/models/Requerimientos/GeneracionRequerimientosSnapshot";
import type { DatosFactor, Factor } from "@/models/Factores/Factor";
import type { GestionRequest } from "@/models/Factores/Gestion";
import type { TestingRequest } from "@/models/Factores/Testing";
import type { EstaticosRequest } from "@/models/Factores/Estaticos";
import type { SoporteItoRequest } from "@/models/Factores/SoporteIto";
import { calcularPestanasFactores } from "@/utils/acumuladosFactores";
import type { RiesgosRequest } from "@/models/Factores/Riesgos";
import type { RolesCostosRequest } from "@/models/RolesCostos/RolesCostos";
import type { PhaseConfig } from "@/models/Cronograma/Cronograma";
import type { ExportSelection } from "@/models/DocumentoFinal/DocumentoFinal";
import type { MatrizDistribucion } from "@/models/FasesCostos/FasesCostos";
import { gestionService } from "@/services/gestionService";
import { testingService } from "@/services/testingService";
import { TESTING_USE_MOCK } from "@/config/services";
import { useTestingAgente } from "@/hooks/useTestingAgente";
import {
  aplicarEvaluacionTesting,
  baseParaTesting,
  esSimulacionIntacta,
  prepararTestingConfirmado,
} from "@/utils/testingMapper";
import {
  aplicarEstaticos,
  catalogoEstaticos,
} from "@/services/estaticosService";
import {
  aplicarSoporteIto,
  catalogoSoporteIto,
} from "@/services/soporteItoService";
import { riesgosService } from "@/services/riesgosService";
import { rolesCostosService } from "@/services/rolesCostosService";
import {
  actualizarRolesCostosEnEstimacion,
  confirmarFasesCostos,
  confirmarRolesCostos,
  confirmarDiasGestion,
  confirmarEstimacionFinal,
  actualizarMatrizDistribucion,
  actualizarCronogramaEnEstimacion,
  confirmarCronograma,
  actualizarDocumentoEnEstimacion,
  confirmarDocumentoFinal,
} from "@/utils/estimacionState";
import { revisarVigenciaFases } from "@/utils/fasesDesdeEstimacion";
import {
  actualizarEstaticosEnEstimacion,
  actualizarSoporteItoEnEstimacion,
  actualizarGestionEnEstimacion,
  actualizarRiesgosEnEstimacion,
  actualizarTestingEnEstimacion,
} from "@/utils/estimacionState";
import type {
  BorradorRequerimiento,
  Requerimiento,
} from "@/models/Requerimientos/Requerimiento";
import { borradoresService } from "@/services/borrador/borradoresService";
import { factoresService } from "@/services/factoresService";
import { camposObligatoriosPendientes } from "@/utils/analisisValidation";
import { parsearEstadoEstimacion } from "@/utils/borradoresSchema";
import {
  aplicarGeneracion,
  analisisIguales,
  clonarEstimacion,
  confirmarFactores,
  confirmarRequerimientos,
  confirmarResumen,
  crearEstimacionVacia,
  editarAnalisis,
  eliminarFactorEnEstimacion,
  eliminarRequerimientoEnEstimacion,
  guardarFactorEnEstimacion,
  guardarRequerimientoEnEstimacion,
  inicializarFactoresEnEstimacion,
  normalizarEstimacion,
  puedeAccederEtapa,
  tieneCambiosSinGuardar,
} from "@/utils/estimacionState";

export interface EstimacionContextValue {
  estimacion: EstadoEstimacion;
  cambiosSinGuardar: boolean;
  validacionVisible: boolean;
  revisionSesion: number;
  guardando: boolean;
  avisoAutoguardado: AvisoAutoguardado | null;
  actualizarAnalisis: (datos: DatosAnalisisResponseDTO) => void;
  aplicarExtraccion: (response: ExtraccionResponse) => void;
  mostrarValidacion: () => void;
  completarAnalisis: () => boolean;
  completarGeneracion: (
    response: Requerimiento[],
    snapshot: GeneracionRequerimientosSnapshot,
  ) => boolean;
  cambiarEtapa: (etapa: EtapaId, pestana?: PestanaDiasGestion) => void;
  nuevaEstimacion: () => void;
  guardarBorrador: () => Promise<void>;
  cargarBorrador: (borrador: Borrador) => void;
  eliminarBorrador: (id: string) => boolean;
  descartarCambios: () => void;
  guardarRequerimiento: (
    datos: BorradorRequerimiento,
    id?: string,
  ) => Promise<Requerimiento>;
  eliminarRequerimiento: (id: string) => Promise<void>;
  completarRequerimientos: () => Promise<boolean>;
  inicializarFactores: () => Promise<void>;
  guardarFactor: (datos: DatosFactor, id?: string) => Promise<Factor>;
  eliminarFactor: (id: string) => Promise<void>;
  completarFactores: () => Promise<void>;
  completarResumen: () => Promise<void>;
  guardarGestion: (request: GestionRequest) => Promise<void>;
  guardarTesting: (request: TestingRequest) => Promise<void>;
  errorTesting: string;
  calculoFactores: ReturnType<typeof calcularPestanasFactores>;
  inicializarDirectos: () => void;
  guardarEstaticos: (request: EstaticosRequest) => Promise<void>;
  guardarSoporteIto: (request: SoporteItoRequest) => Promise<void>;
  guardarRiesgos: (request: RiesgosRequest) => Promise<void>;
  guardarRolesCostos: (request: RolesCostosRequest) => Promise<void>;
  completarRolesCostos: () => Promise<void>;
  horasPorRolYFase: readonly FilaHorasRolFase[];
  resultadoDiasGestion: ResultadoDiasGestion;
  horasGestionCalculadas: number;
  actualizarDiasGestion: (datos: EstadoDiasGestion) => void;
  completarEstimacionFinal: () => Promise<void>;
  completarDiasGestion: () => Promise<void>;
  completarFasesCostos: () => Promise<void>;
  guardarMatrizDistribucion: (matriz: MatrizDistribucion) => void;
  guardarCronograma: (entradas: PhaseConfig[]) => Promise<void>;
  completarCronograma: () => Promise<void>;
  actualizarDocumento: (
    observaciones: string,
    seleccion: ExportSelection,
  ) => Promise<void>;
  historial: ReturnType<typeof historialService.listar>;
  completarDocumento: (modelo: DocumentoFinal) => Promise<void>;
}
export type AvisoAutoguardado =
  | { tipo: "exito" }
  | { tipo: "error"; mensaje: string };
interface EstadoContexto {
  estimacion: EstadoEstimacion;
  guardada: EstadoEstimacion;
  validacionVisible: boolean;
  avisoAutoguardado: AvisoAutoguardado | null;
}
interface InicializacionFactores {
  id: string;
  sesion: number;
  controller: AbortController;
  promesa: Promise<void>;
}
function crearEstadoContexto(): EstadoContexto {
  const estimacion = crearEstimacionVacia();
  return {
    estimacion,
    guardada: clonarEstimacion(estimacion),
    validacionVisible: false,
    avisoAutoguardado: null,
  };
}
const PAUSA_AUTOGUARDADO_MS = 450;

function conPropuestaTesting(
  estimacion: EstadoEstimacion,
  base: number | null,
) {
  return !TESTING_USE_MOCK || estimacion.testingInicializado
    ? estimacion
    : actualizarTestingEnEstimacion(
        estimacion,
        testingService.aplicar({ accion: "inicializar" }, [], base).actividades,
      );
}

function conPropuestaEstaticos(estimacion: EstadoEstimacion) {
  const conTesting = conPropuestaTesting(
    estimacion,
    baseParaTesting(estimacion),
  );
  const conEstaticos = conTesting.estaticosInicializados
    ? conTesting
    : actualizarEstaticosEnEstimacion(conTesting, catalogoEstaticos());
  return conEstaticos.soporteItoInicializado
    ? conEstaticos
    : actualizarSoporteItoEnEstimacion(conEstaticos, catalogoSoporteIto());
}

function conPropuestaRiesgos(estimacion: EstadoEstimacion) {
  const previa = conPropuestaEstaticos(estimacion);
  if (previa.riesgosInicializados) return previa;
  const { riesgos } = riesgosService.aplicar(
    { accion: "inicializar" },
    previa.riesgos,
  );
  return actualizarRiesgosEnEstimacion(previa, riesgos);
}

function conPropuestaGestion(estimacion: EstadoEstimacion) {
  const previa = conPropuestaRiesgos(estimacion);
  if (previa.gestionInicializada) return previa;
  return actualizarGestionEnEstimacion(
    previa,
    gestionService.aplicar({ accion: "inicializar" }, previa.rolesGestion)
      .roles,
  );
}

export const EstimacionContext = createContext<
  EstimacionContextValue | undefined
>(undefined);
export function EstimacionProvider({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<EstadoContexto>(crearEstadoContexto);
  const [historial, setHistorial] = useState(historialService.listar);
  const [guardando, setGuardando] = useState(false);
  const estadoRef = useRef(estado),
    sesionRef = useRef(0),
    guardandoRef = useRef(false);
  const inicializacionFactoresRef = useRef<InicializacionFactores | null>(null);
  const { errorTesting, iniciarTesting, cancelarTesting, liberarTesting } =
    useTestingAgente(guardandoRef);
  const actualizarEstado = useCallback(
    (actualizar: (actual: EstadoContexto) => EstadoContexto): void => {
      const siguiente = actualizar(estadoRef.current);
      if (
        estadoRef.current.estimacion.estadosEtapas.requerimientos ===
          "completada" &&
        siguiente.estimacion.estadosEtapas.requerimientos !== "completada"
      )
        cancelarTesting();
      if (
        siguiente.estimacion.documentoFinalizado &&
        siguiente.estimacion.estadosEtapas["documento-final"] !== "completada"
      ) {
        siguiente.estimacion = {
          ...siguiente.estimacion,
          documentoFinalizado: false,
        };
      }
      estadoRef.current = siguiente;
      setEstado(siguiente);
    },
    [cancelarTesting],
  );
  const generarTesting = useCallback(() => {
    const { estimacion } = estadoRef.current;
    const sesion = sesionRef.current;
    return iniciarTesting(estimacion, (resultado) => {
      actualizarEstado((actual) => {
        const vigente = actual.estimacion;
        if (
          sesionRef.current !== sesion ||
          vigente.id !== estimacion.id ||
          vigente.estadosEtapas.requerimientos !== "completada" ||
          vigente.testingInicializado
        )
          return actual;
        return {
          ...actual,
          estimacion: aplicarEvaluacionTesting(vigente, resultado),
        };
      });
    });
  }, [actualizarEstado, iniciarTesting]);
  const cambiarGuardado = useCallback(
    (enCurso: boolean): void => {
      guardandoRef.current = enCurso;
      setGuardando(enCurso);
      if (!enCurso) liberarTesting();
    },
    [liberarTesting],
  );
  const { estimacion, guardada } = estado;
  const cambiosSinGuardar = tieneCambiosSinGuardar(estimacion, guardada);
  useEffect(() => {
    if (!cambiosSinGuardar || guardando) return;
    const temporizador = window.setTimeout(() => {
      const actual = estadoRef.current;
      if (
        guardandoRef.current ||
        actual.estimacion !== estimacion ||
        actual.guardada !== guardada
      )
        return;
      try {
        borradoresService.autoguardar({ estimacion });
        actualizarEstado((vigente) => ({
          ...vigente,
          guardada: estimacion,
          avisoAutoguardado: { tipo: "exito" },
        }));
      } catch (error: unknown) {
        const mensaje =
          error instanceof Error
            ? error.message
            : "No se pudo guardar el borrador.";
        actualizarEstado((vigente) => ({
          ...vigente,
          avisoAutoguardado: { tipo: "error", mensaje },
        }));
      }
    }, PAUSA_AUTOGUARDADO_MS);
    return () => window.clearTimeout(temporizador);
  }, [actualizarEstado, cambiosSinGuardar, estimacion, guardada, guardando]);
  const actualizarAnalisis = useCallback(
    (datos: DatosAnalisisResponseDTO): void => {
      actualizarEstado((actual) => ({
        ...actual,
        estimacion: editarAnalisis(actual.estimacion, datos),
      }));
    },
    [actualizarEstado],
  );
  const aplicarExtraccion = useCallback(
    (response: ExtraccionResponse): void => {
      actualizarEstado((actual) => {
        const estimacion = editarAnalisis(actual.estimacion, response.analisis);
        return {
          ...actual,
          estimacion: {
            ...estimacion,
            extraidos: [
              ...new Set([...estimacion.extraidos, ...response.extraidos]),
            ],
          },
        };
      });
    },
    [actualizarEstado],
  );
  const mostrarValidacion = useCallback(
    () =>
      actualizarEstado((actual) => ({ ...actual, validacionVisible: true })),
    [actualizarEstado],
  );
  const completarAnalisis = useCallback((): boolean => {
    const completo =
      camposObligatoriosPendientes(estadoRef.current.estimacion.analisis)
        .length === 0;
    actualizarEstado((actual) => ({ ...actual, validacionVisible: true }));
    return completo;
  }, [actualizarEstado]);
  const completarGeneracion = useCallback(
    (
      response: Requerimiento[],
      snapshot: GeneracionRequerimientosSnapshot,
    ): boolean => {
      let aplicada = false;
      actualizarEstado((actual) => {
        const estimacion = aplicarGeneracion(
          actual.estimacion,
          response,
          snapshot,
        );
        if (!estimacion) return actual;
        aplicada = true;
        return { ...actual, estimacion, validacionVisible: true };
      });
      return aplicada;
    },
    [actualizarEstado],
  );
  const cambiarEtapa = useCallback(
    (etapa: EtapaId, pestana?: PestanaDiasGestion) => {
      actualizarEstado((actual) => {
        if (!puedeAccederEtapa(actual.estimacion, etapa)) return actual;
        const pestanaDiasGestion =
          pestana ?? actual.estimacion.pestanaDiasGestion;
        return {
          ...actual,
          estimacion: {
            ...actual.estimacion,
            etapaActual: etapa,
            pestanaDiasGestion,
          },
        };
      });
    },
    [actualizarEstado],
  );
  const cancelarInicializacionFactores = useCallback(() => {
    inicializacionFactoresRef.current?.controller.abort();
    inicializacionFactoresRef.current = null;
  }, []);
  const nuevaEstimacion = useCallback(() => {
    cancelarTesting();
    cancelarInicializacionFactores();
    sesionRef.current += 1;
    actualizarEstado(() => crearEstadoContexto());
  }, [actualizarEstado, cancelarInicializacionFactores, cancelarTesting]);

  const guardarBorrador = useCallback(async (): Promise<void> => {
    if (guardandoRef.current)
      throw new Error("Hay un guardado en curso. Espera a que termine.");
    cambiarGuardado(true);
    const snapshot = clonarEstimacion(estadoRef.current.estimacion),
      sesion = sesionRef.current;
    try {
      await borradoresService.guardar({ estimacion: snapshot });
      if (sesion !== sesionRef.current) return;
      actualizarEstado((actual) => ({
        ...actual,
        guardada: snapshot,
        avisoAutoguardado: null,
      }));
    } finally {
      cambiarGuardado(false);
    }
  }, [actualizarEstado, cambiarGuardado]);
  const cargarBorrador = useCallback(
    (borrador: Borrador): void => {
      const estimacion = normalizarEstimacion(
        parsearEstadoEstimacion(borrador.estimacion),
      );
      // Un borrador antiguo puede tener filas manuales aunque su marca sea falsa.
      if (
        !estimacion.evaluacionTesting &&
        !estimacion.testingInicializado &&
        estimacion.actividadesTesting.length &&
        !esSimulacionIntacta(estimacion)
      )
        estimacion.testingInicializado = true;
      if (estimacion.id === estadoRef.current.estimacion.id)
        estimacion.proximoCodigoRequerimiento = Math.max(
          estimacion.proximoCodigoRequerimiento,
          estadoRef.current.estimacion.proximoCodigoRequerimiento,
        );
      cancelarTesting(estimacion);
      cancelarInicializacionFactores();
      sesionRef.current += 1;
      actualizarEstado(() => ({
        estimacion,
        guardada: clonarEstimacion(estimacion),
        validacionVisible: false,
        avisoAutoguardado: null,
      }));
    },
    [actualizarEstado, cancelarInicializacionFactores, cancelarTesting],
  );
  const eliminarBorrador = useCallback(
    (id: string): boolean => {
      if (guardandoRef.current)
        throw new Error("Hay un guardado en curso. Espera a que termine.");
      borradoresService.eliminar(id);
      const estabaAbierto = estadoRef.current.estimacion.id === id;
      if (estabaAbierto) nuevaEstimacion();
      return estabaAbierto;
    },
    [nuevaEstimacion],
  );
  const descartarCambios = useCallback(() => {
    cancelarTesting(estadoRef.current.guardada);
    cancelarInicializacionFactores();
    sesionRef.current += 1;
    actualizarEstado((actual) => ({
      ...actual,
      estimacion: clonarEstimacion(actual.guardada),
      validacionVisible: false,
      avisoAutoguardado: null,
    }));
  }, [actualizarEstado, cancelarInicializacionFactores, cancelarTesting]);

  const inicializarFactores = useCallback((): Promise<void> => {
    const original = clonarEstimacion(estadoRef.current.estimacion),
      sesion = sesionRef.current;
    if (original.factoresInicializados) return Promise.resolve();
    const pendiente = inicializacionFactoresRef.current;
    if (pendiente?.id === original.id && pendiente.sesion === sesion)
      return pendiente.promesa;
    cancelarInicializacionFactores();
    const controller = new AbortController();
    const promesa = factoresService
      .inicializar(
        {
          analisis: original.analisis,
          requerimientos: original.requerimientos,
        },
        controller.signal,
      )
      .then((respuesta) => {
        if (
          controller.signal.aborted ||
          sesionRef.current !== sesion ||
          estadoRef.current.estimacion.id !== original.id
        )
          throw new DOMException("La operación fue cancelada.", "AbortError");
        if (estadoRef.current.estimacion.factoresInicializados) return;
        // TODO: confirmar el mensaje de cambio concurrente con los datos del agente.
        // Testing puede terminar antes que Comunes sin cambiar sus entradas.
        const vigente = estadoRef.current.estimacion;
        if (
          !analisisIguales(vigente.analisis, original.analisis) ||
          JSON.stringify(vigente.requerimientos) !==
            JSON.stringify(original.requerimientos)
        )
          throw new Error(
            "Los datos cambiaron mientras se proponían los factores. Vuelve a intentarlo.",
          );
        // Se usa el estado vigente para conservar la ruta si el analista volvió a Requerimientos.
        actualizarEstado((actual) => ({
          ...actual,
          estimacion: inicializarFactoresEnEstimacion(
            actual.estimacion,
            respuesta.factores,
          ),
        }));
      })
      .finally(() => {
        // Una petición cancelada no puede limpiar la referencia de un proyecto nuevo.
        if (inicializacionFactoresRef.current?.controller === controller)
          inicializacionFactoresRef.current = null;
      });
    inicializacionFactoresRef.current = {
      id: original.id,
      sesion,
      controller,
      promesa,
    };
    return promesa;
  }, [actualizarEstado, cancelarInicializacionFactores]);

  const persistirCambio = useCallback(
    async (
      siguiente: EstadoEstimacion,
      original: EstadoEstimacion,
      sesion: number,
    ): Promise<void> => {
      const { borrador } = await borradoresService.guardar({
        estimacion: revisarVigenciaFases(original, siguiente),
      });
      if (
        sesion !== sesionRef.current ||
        estadoRef.current.estimacion.id !== original.id ||
        tieneCambiosSinGuardar(estadoRef.current.estimacion, original)
      ) {
        throw new Error(
          "La estimación cambió durante el guardado. Revisa los datos y vuelve a intentarlo.",
        );
      }
      const confirmada = normalizarEstimacion(borrador.estimacion);
      actualizarEstado((actual) => ({
        ...actual,
        estimacion: confirmada,
        guardada: clonarEstimacion(confirmada),
        avisoAutoguardado: tieneCambiosSinGuardar(confirmada, actual.guardada)
          ? { tipo: "exito" }
          : null,
      }));
    },
    [actualizarEstado],
  );

  const guardarRequerimiento = useCallback(
    async (
      datos: BorradorRequerimiento,
      id?: string,
    ): Promise<Requerimiento> => {
      if (guardandoRef.current)
        throw new Error("Hay un guardado en curso. Espera a que termine.");
      cambiarGuardado(true);
      const original = clonarEstimacion(estadoRef.current.estimacion),
        sesion = sesionRef.current;
      try {
        const { estimacion: siguiente, requerimiento } =
          guardarRequerimientoEnEstimacion(original, datos, id);
        await persistirCambio(siguiente, original, sesion);
        return requerimiento;
      } finally {
        cambiarGuardado(false);
      }
    },
    [cambiarGuardado, persistirCambio],
  );
  const eliminarRequerimiento = useCallback(
    async (id: string): Promise<void> => {
      if (guardandoRef.current)
        throw new Error("Hay un guardado en curso. Espera a que termine.");
      cambiarGuardado(true);
      const original = clonarEstimacion(estadoRef.current.estimacion),
        sesion = sesionRef.current;
      try {
        await persistirCambio(
          eliminarRequerimientoEnEstimacion(original, id),
          original,
          sesion,
        );
      } finally {
        cambiarGuardado(false);
      }
    },
    [cambiarGuardado, persistirCambio],
  );
  const completarRequerimientos = useCallback(async (): Promise<boolean> => {
    if (guardandoRef.current)
      throw new Error("Hay un guardado en curso. Espera a que termine.");
    const original = clonarEstimacion(estadoRef.current.estimacion),
      siguiente = confirmarRequerimientos(original);
    if (!siguiente) return false;
    cambiarGuardado(true);
    const sesion = sesionRef.current;
    try {
      const preparada = TESTING_USE_MOCK
        ? siguiente
        : await prepararTestingConfirmado(siguiente);
      await persistirCambio(preparada, original, sesion);
      void generarTesting();
      return true;
    } finally {
      cambiarGuardado(false);
    }
  }, [cambiarGuardado, persistirCambio, generarTesting]);

  const guardarFactor = useCallback(
    async (datos: DatosFactor, id?: string): Promise<Factor> => {
      const idOriginal = estadoRef.current.estimacion.id,
        sesion = sesionRef.current;
      await inicializarFactores();
      if (
        sesion !== sesionRef.current ||
        estadoRef.current.estimacion.id !== idOriginal
      )
        throw new DOMException("La operación fue cancelada.", "AbortError");
      if (guardandoRef.current)
        throw new Error("Hay un guardado en curso. Espera a que termine.");
      cambiarGuardado(true);
      const original = clonarEstimacion(estadoRef.current.estimacion);
      try {
        const { estimacion: siguiente, factor } = guardarFactorEnEstimacion(
          original,
          datos,
          id,
        );
        await persistirCambio(siguiente, original, sesion);
        return factor;
      } finally {
        cambiarGuardado(false);
      }
    },
    [cambiarGuardado, inicializarFactores, persistirCambio],
  );
  const eliminarFactor = useCallback(
    async (id: string): Promise<void> => {
      const idOriginal = estadoRef.current.estimacion.id,
        sesion = sesionRef.current;
      await inicializarFactores();
      if (
        sesion !== sesionRef.current ||
        estadoRef.current.estimacion.id !== idOriginal
      )
        throw new DOMException("La operación fue cancelada.", "AbortError");
      if (guardandoRef.current)
        throw new Error("Hay un guardado en curso. Espera a que termine.");
      cambiarGuardado(true);
      const original = clonarEstimacion(estadoRef.current.estimacion);
      try {
        await persistirCambio(
          eliminarFactorEnEstimacion(original, id),
          original,
          sesion,
        );
      } finally {
        cambiarGuardado(false);
      }
    },
    [cambiarGuardado, inicializarFactores, persistirCambio],
  );
  const guardarGestion = useCallback(
    async (request: GestionRequest): Promise<void> => {
      const actual = estadoRef.current.estimacion;
      if (
        request.accion === "inicializar" &&
        actual.gestionInicializada &&
        actual.riesgosInicializados &&
        actual.estaticosInicializados &&
        actual.soporteItoInicializado &&
        (!TESTING_USE_MOCK || actual.testingInicializado)
      )
        return;
      if (guardandoRef.current)
        throw new Error("Hay un guardado en curso. Espera a que termine.");
      if (request.accion === "inicializar") {
        // El autoguardado central conserva la propuesta sin bloquear la navegación.
        actualizarEstado((vigente) => ({
          ...vigente,
          estimacion: conPropuestaGestion(vigente.estimacion),
        }));
        return;
      }
      cambiarGuardado(true);
      const original = clonarEstimacion(actual),
        sesion = sesionRef.current;
      try {
        const { roles } = gestionService.aplicar(
          request,
          original.rolesGestion,
        );
        await persistirCambio(
          actualizarGestionEnEstimacion(original, roles),
          original,
          sesion,
        );
      } finally {
        cambiarGuardado(false);
      }
    },
    [actualizarEstado, cambiarGuardado, persistirCambio],
  );

  const guardarTesting = useCallback(
    async (request: TestingRequest): Promise<void> => {
      const actual = estadoRef.current.estimacion;
      if (request.accion === "inicializar" && actual.testingInicializado)
        return;
      if (!TESTING_USE_MOCK && !actual.testingInicializado) {
        if (request.accion === "inicializar") return generarTesting();
        throw new Error("Espera a que se genere Testing antes de editar.");
      }
      // TODO: confirmar el texto para guardados simultáneos.
      if (guardandoRef.current)
        throw new Error("Hay un guardado en curso. Espera a que termine.");
      const original = clonarEstimacion(actual);
      const sesion = sesionRef.current;
      const base = baseParaTesting(original);
      const conTesting = conPropuestaTesting(original, base);
      if (request.accion === "inicializar") {
        // El autoguardado central conserva la propuesta sin bloquear la navegación.
        actualizarEstado((vigente) => ({ ...vigente, estimacion: conTesting }));
        return;
      }

      cambiarGuardado(true);
      try {
        const { actividades } = testingService.aplicar(
          request,
          conTesting.actividadesTesting,
          base,
        );
        const siguiente = actualizarTestingEnEstimacion(
          conTesting,
          actividades,
        );
        await persistirCambio(siguiente, original, sesion);
      } finally {
        cambiarGuardado(false);
      }
    },
    [actualizarEstado, cambiarGuardado, persistirCambio, generarTesting],
  );

  const inicializarDirectos = useCallback(() => {
    actualizarEstado((actual) => {
      const estimacion = conPropuestaEstaticos(actual.estimacion);
      return estimacion === actual.estimacion
        ? actual
        : { ...actual, estimacion };
    });
  }, [actualizarEstado]);

  const guardarDirectos = useCallback(
    async (aplicar: (estado: EstadoEstimacion) => EstadoEstimacion) => {
      if (guardandoRef.current)
        throw new Error("Hay un guardado en curso. Espera a que termine.");
      const original = clonarEstimacion(estadoRef.current.estimacion);
      cambiarGuardado(true);
      try {
        await persistirCambio(aplicar(original), original, sesionRef.current);
      } finally {
        cambiarGuardado(false);
      }
    },
    [cambiarGuardado, persistirCambio],
  );

  const guardarEstaticos = useCallback(
    (request: EstaticosRequest) =>
      guardarDirectos((estado) =>
        actualizarEstaticosEnEstimacion(
          estado,
          aplicarEstaticos(request, estado.estaticos),
        ),
      ),
    [guardarDirectos],
  );

  const guardarSoporteIto = useCallback(
    (request: SoporteItoRequest) =>
      guardarDirectos((estado) =>
        actualizarSoporteItoEnEstimacion(
          estado,
          aplicarSoporteIto(request, estado.soporteIto),
        ),
      ),
    [guardarDirectos],
  );

  const guardarRiesgos = useCallback(
    async (request: RiesgosRequest): Promise<void> => {
      const actual = estadoRef.current.estimacion;
      if (
        request.accion === "inicializar" &&
        actual.riesgosInicializados &&
        actual.estaticosInicializados &&
        actual.soporteItoInicializado &&
        (!TESTING_USE_MOCK || actual.testingInicializado)
      )
        return;
      if (guardandoRef.current)
        throw new Error("Hay un guardado en curso. Espera a que termine.");
      if (request.accion === "inicializar") {
        actualizarEstado((vigente) => ({
          ...vigente,
          estimacion: conPropuestaRiesgos(vigente.estimacion),
        }));
        return;
      }
      cambiarGuardado(true);
      const original = clonarEstimacion(actual),
        sesion = sesionRef.current;
      try {
        const { riesgos } = riesgosService.aplicar(request, original.riesgos);
        await persistirCambio(
          actualizarRiesgosEnEstimacion(original, riesgos),
          original,
          sesion,
        );
      } finally {
        cambiarGuardado(false);
      }
    },
    [actualizarEstado, cambiarGuardado, persistirCambio],
  );

  const completarFactores = useCallback(async (): Promise<void> => {
    // TODO: confirmar el mensaje de bloqueo para una etapa previa pendiente o desactualizada.
    if (
      estadoRef.current.estimacion.estadosEtapas.requerimientos !== "completada"
    )
      throw new Error("Completa y confirma Requerimientos antes de continuar.");
    if (!TESTING_USE_MOCK && !estadoRef.current.estimacion.testingInicializado)
      throw new Error(
        errorTesting
          ? "Reintenta la generación en Testing antes de continuar."
          : "Espera a que termine la generación de Testing.",
      );
    const idOriginal = estadoRef.current.estimacion.id,
      sesion = sesionRef.current;
    // También espera la carga que ya esté en curso; no genera un segundo catálogo.
    await inicializarFactores();
    if (
      sesion !== sesionRef.current ||
      estadoRef.current.estimacion.id !== idOriginal
    )
      throw new DOMException("La operación fue cancelada.", "AbortError");
    if (guardandoRef.current)
      throw new Error("Hay un guardado en curso. Espera a que termine.");
    cambiarGuardado(true);
    const original = clonarEstimacion(estadoRef.current.estimacion);
    try {
      await persistirCambio(
        confirmarFactores(conPropuestaGestion(original)),
        original,
        sesion,
      );
    } finally {
      cambiarGuardado(false);
    }
  }, [cambiarGuardado, inicializarFactores, persistirCambio, errorTesting]);

  const completarResumen = useCallback(async (): Promise<void> => {
    if (guardandoRef.current)
      throw new Error("Hay un guardado en curso. Espera a que termine.");
    const original = clonarEstimacion(estadoRef.current.estimacion);
    const sesion = sesionRef.current;
    const confirmada = confirmarResumen(original);
    cambiarGuardado(true);
    try {
      await persistirCambio(confirmada, original, sesion);
    } finally {
      cambiarGuardado(false);
    }
  }, [cambiarGuardado, persistirCambio]);

  const guardarRolesCostos = useCallback(
    async (request: RolesCostosRequest): Promise<void> => {
      const actual = estadoRef.current.estimacion;
      if (request.accion === "inicializar" && actual.rolesCostosInicializados)
        return;
      if (guardandoRef.current)
        throw new Error("Hay un guardado en curso. Espera a que termine.");
      const { roles } = rolesCostosService.aplicar(request, actual.rolesCostos);
      const siguiente = actualizarRolesCostosEnEstimacion(actual, roles);
      if (request.accion === "inicializar") {
        actualizarEstado((vigente) => ({ ...vigente, estimacion: siguiente }));
        return;
      }
      cambiarGuardado(true);
      const original = clonarEstimacion(actual),
        sesion = sesionRef.current;
      try {
        await persistirCambio(siguiente, original, sesion);
      } finally {
        cambiarGuardado(false);
      }
    },
    [actualizarEstado, cambiarGuardado, persistirCambio],
  );

  const completarRolesCostos = useCallback(async (): Promise<void> => {
    if (guardandoRef.current)
      throw new Error("Hay un guardado en curso. Espera a que termine.");
    const original = clonarEstimacion(estadoRef.current.estimacion),
      sesion = sesionRef.current;
    const confirmada = confirmarRolesCostos(original);
    cambiarGuardado(true);
    try {
      await persistirCambio(confirmada, original, sesion);
    } finally {
      cambiarGuardado(false);
    }
  }, [cambiarGuardado, persistirCambio]);

  const confirmarPaso = useCallback(
    async (confirmar: (actual: EstadoEstimacion) => EstadoEstimacion) => {
      if (guardandoRef.current)
        throw new Error("Hay un guardado en curso. Espera a que termine.");
      const original = clonarEstimacion(estadoRef.current.estimacion);
      const confirmada = confirmar(original);
      cambiarGuardado(true);
      try {
        await persistirCambio(confirmada, original, sesionRef.current);
      } finally {
        cambiarGuardado(false);
      }
    },
    [cambiarGuardado, persistirCambio],
  );

  const completarFasesCostos = useCallback(
    () => confirmarPaso(confirmarFasesCostos),
    [confirmarPaso],
  );
  const completarDiasGestion = useCallback(
    () => confirmarPaso(confirmarDiasGestion),
    [confirmarPaso],
  );
  const completarEstimacionFinal = useCallback(
    () => confirmarPaso(confirmarEstimacionFinal),
    [confirmarPaso],
  );

  const guardarMatrizDistribucion = useCallback(
    (matriz: MatrizDistribucion) => {
      actualizarEstado((actual) => ({
        ...actual,
        estimacion: actualizarMatrizDistribucion(actual.estimacion, matriz),
      }));
    },
    [actualizarEstado],
  );

  const actualizarDiasGestion = useCallback(
    (datos: EstadoDiasGestion) => {
      actualizarEstado((actual) => ({
        ...actual,
        estimacion: actualizarDiasGestionEnEstimacion(actual.estimacion, datos),
      }));
    },
    [actualizarEstado],
  );

  const guardarCronograma = useCallback(
    async (entradas: PhaseConfig[]): Promise<void> => {
      if (guardandoRef.current)
        throw new Error("Hay un guardado en curso. Espera a que termine.");
      cambiarGuardado(true);
      const original = clonarEstimacion(estadoRef.current.estimacion),
        sesion = sesionRef.current;
      try {
        await persistirCambio(
          actualizarCronogramaEnEstimacion(original, entradas),
          original,
          sesion,
        );
      } finally {
        cambiarGuardado(false);
      }
    },
    [cambiarGuardado, persistirCambio],
  );

  const completarCronograma = useCallback(async (): Promise<void> => {
    if (guardandoRef.current)
      throw new Error("Hay un guardado en curso. Espera a que termine.");
    cambiarGuardado(true);
    const original = clonarEstimacion(estadoRef.current.estimacion),
      sesion = sesionRef.current;
    try {
      await persistirCambio(confirmarCronograma(original), original, sesion);
    } finally {
      cambiarGuardado(false);
    }
  }, [cambiarGuardado, persistirCambio]);

  const actualizarDocumento = useCallback(
    async (
      observaciones: string,
      seleccion: ExportSelection,
    ): Promise<void> => {
      actualizarEstado((actual) => ({
        ...actual,
        estimacion: actualizarDocumentoEnEstimacion(
          actual.estimacion,
          observaciones,
          seleccion,
        ),
      }));
    },
    [actualizarEstado],
  );

  const completarDocumento = useCallback(
    async (modelo: DocumentoFinal): Promise<void> => {
      if (guardandoRef.current)
        throw new Error("Hay un guardado en curso. Espera a que termine.");
      const cierre = confirmarDocumentoFinal(estadoRef.current.estimacion);
      const entradas = historialService.guardarEstimacion(cierre, modelo, () =>
        borradoresService.autoguardar({ estimacion: cierre }),
      );
      setHistorial(entradas);
      actualizarEstado((actual) => ({
        ...actual,
        estimacion: cierre,
        guardada: cierre,
        avisoAutoguardado: null,
      }));
    },
    [actualizarEstado],
  );

  const calculoFactores = useMemo(
    () => calcularPestanasFactores(estimacion),
    [estimacion],
  );
  const horasPorRolYFase = useMemo(
    () => obtenerHorasPorRolYFase(estimacion),
    [estimacion],
  );
  const resultadoDiasGestion = useMemo(
    () => calcularDiasGestion(horasPorRolYFase, estimacion.diasGestion),
    [horasPorRolYFase, estimacion.diasGestion],
  );

  const value = useMemo<EstimacionContextValue>(
    () => ({
      horasPorRolYFase,
      resultadoDiasGestion,
      horasGestionCalculadas: resultadoDiasGestion.totalHorasGestion,
      actualizarDiasGestion,
      historial,
      estimacion,
      cambiosSinGuardar,
      guardando,
      avisoAutoguardado: estado.avisoAutoguardado,
      validacionVisible: estado.validacionVisible,
      revisionSesion: sesionRef.current,
      actualizarAnalisis,
      aplicarExtraccion,
      mostrarValidacion,
      completarAnalisis,
      completarGeneracion,
      cambiarEtapa,
      nuevaEstimacion,
      guardarBorrador,
      cargarBorrador,
      eliminarBorrador,
      descartarCambios,
      guardarRequerimiento,
      eliminarRequerimiento,
      completarRequerimientos,
      inicializarFactores,
      guardarFactor,
      eliminarFactor,
      completarFactores,
      guardarGestion,
      guardarTesting,
      errorTesting,
      calculoFactores,
      inicializarDirectos,
      guardarEstaticos,
      guardarSoporteIto,
      guardarRiesgos,
      completarResumen,
      guardarRolesCostos,
      completarRolesCostos,
      completarDiasGestion,
      completarEstimacionFinal,
      completarFasesCostos,
      guardarMatrizDistribucion,
      guardarCronograma,
      completarCronograma,
      actualizarDocumento,
      completarDocumento,
    }),
    [
      historial,
      horasPorRolYFase,
      resultadoDiasGestion,
      actualizarDiasGestion,
      estado,
      estimacion,
      cambiosSinGuardar,
      guardando,
      actualizarAnalisis,
      aplicarExtraccion,
      mostrarValidacion,
      completarAnalisis,
      completarGeneracion,
      cambiarEtapa,
      nuevaEstimacion,
      guardarBorrador,
      cargarBorrador,
      eliminarBorrador,
      descartarCambios,
      guardarRequerimiento,
      eliminarRequerimiento,
      completarRequerimientos,
      inicializarFactores,
      guardarFactor,
      eliminarFactor,
      completarFactores,
      guardarGestion,
      guardarTesting,
      errorTesting,
      calculoFactores,
      inicializarDirectos,
      guardarEstaticos,
      guardarSoporteIto,
      guardarRiesgos,
      completarResumen,
      guardarRolesCostos,
      completarRolesCostos,
      completarDiasGestion,
      completarEstimacionFinal,
      completarFasesCostos,
      guardarMatrizDistribucion,
      guardarCronograma,
      completarCronograma,
      actualizarDocumento,
      completarDocumento,
    ],
  );
  return (
    <EstimacionContext.Provider value={value}>
      {children}
    </EstimacionContext.Provider>
  );
}
