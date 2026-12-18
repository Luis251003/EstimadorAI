import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useEstimacion } from "@/hooks/useEstimacion";
import { useToast } from "@/hooks/useToast";
import type {
  BorradorRequerimiento,
  Requerimiento,
} from "@/models/Requerimientos/Requerimiento";
import type { GeneracionRequerimientosSnapshot } from "@/models/Requerimientos/GeneracionRequerimientosSnapshot";
import type { EstadoPanelRequerimiento } from "@/pages/Requerimientos/components/PanelRequerimiento";
import {
  crearFiltrosVacios,
  filtrarRequerimientos,
} from "@/pages/Requerimientos/utils/filtrarRequerimientos";
import {
  idEstimacionPendiente,
  requerimientosService,
} from "@/services/requerimiento/requerimientosService";
import { sumarRequerimientos } from "@/utils/calculoRequerimientos";
import { codigoRequerimiento } from "@/utils/estimacionState";

/* ───────────── Generación con el agente (Análisis) ───────────── */

type EstadoGeneracion = "cerrado" | "guardando" | "generando" | "error";
type RespuestaPendiente =
  | { tipo: "resultado"; respuesta: Requerimiento[] }
  | { tipo: "error"; mensaje: string };

function useGeneracion() {
  const {
    estimacion,
    revisionSesion,
    guardarBorrador,
    completarAnalisis,
    completarGeneracion,
  } = useEstimacion();
  const navigate = useNavigate();
  const [estado, setEstado] = useState<EstadoGeneracion>("cerrado");
  const [error, setError] = useState("");
  const [confirmarCancelacion, setConfirmarCancelacion] = useState(false);
  const [borradorGuardado, setBorradorGuardado] = useState(false);
  const [mensajeExito, setMensajeExito] = useState("");
  const [advertirRegeneracion, setAdvertirRegeneracion] = useState(false);
  const limpiarMensajeExito = useCallback(() => setMensajeExito(""), []);
  const [snapshot, setSnapshot] = useState<GeneracionRequerimientosSnapshot | null>(
    null,
  );
  const abortRef = useRef<AbortController | null>(null);
  const reintentoRef = useRef<string | undefined>(undefined);
  const secuenciaRef = useRef(0);
  const confirmacionRef = useRef(false);
  const pendienteRef = useRef<RespuestaPendiente | null>(null);
  const estimacionRef = useRef(estimacion);
  estimacionRef.current = estimacion;

  // Solo usa refs, por eso es estable y puede ir en las dependencias del efecto.
  const detener = useCallback((): void => {
    secuenciaRef.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;
    confirmacionRef.current = false;
    pendienteRef.current = null;
    reintentoRef.current = undefined;
  }, []);

  useEffect(() => {
    detener();
    setEstado("cerrado");
    setConfirmarCancelacion(false);
    setSnapshot(null);
    setError("");
    setMensajeExito("");
    setAdvertirRegeneracion(false);
    return detener;
  }, [revisionSesion, detener]);

  const ocupado = estado === "guardando" || estado === "generando";
  useEffect(() => {
    if (!ocupado) return;
    const avisar = (event: BeforeUnloadEvent): void => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", avisar);
    return () => window.removeEventListener("beforeunload", avisar);
  }, [ocupado]);

  function confirmarRespuesta(
    response: Requerimiento[],
    request: GeneracionRequerimientosSnapshot,
  ): void {
    if (!completarGeneracion(response, request)) {
      setEstado("cerrado");
      return;
    }
    setEstado("cerrado");
    const total = response.length;
    setMensajeExito(
      total === 1
        ? "Se generó 1 requerimiento"
        : "Se generaron " + total + " requerimientos",
    );
    navigate("/requerimientos");
  }

  async function ejecutar(
    request: GeneracionRequerimientosSnapshot,
  ): Promise<void> {
    if (abortRef.current) return;
    const controller = new AbortController();
    abortRef.current = controller;
    const secuencia = ++secuenciaRef.current;
    setSnapshot(request);
    setError("");
    setBorradorGuardado(false);
    setConfirmarCancelacion(false);
    confirmacionRef.current = false;
    pendienteRef.current = null;
    setEstado("guardando");
    try {
      // La persistencia termina antes de pedir resultados; un error no inicia la generación.
      await guardarBorrador();
      if (controller.signal.aborted || secuencia !== secuenciaRef.current)
        return;
      if (request.estimacionId !== estimacionRef.current.id) {
        // La estimación cambió mientras se guardaba: se cierra para no dejar el spinner colgado.
        setEstado("cerrado");
        return;
      }
      setBorradorGuardado(true);
      setEstado("generando");
      const response = await requerimientosService.generar(
        request.analisis,
        request.estimacionId,
        {
          signal: controller.signal,
          ...(reintentoRef.current
            ? { reintentarId: reintentoRef.current }
            : {}),
        },
      );
      if (controller.signal.aborted || secuencia !== secuenciaRef.current)
        return;
      reintentoRef.current = undefined;
      if (confirmacionRef.current) {
        pendienteRef.current = { tipo: "resultado", respuesta: response };
        return;
      }
      confirmarRespuesta(response, request);
    } catch (reason: unknown) {
      if (controller.signal.aborted || secuencia !== secuenciaRef.current)
        return;
      reintentoRef.current =
        idEstimacionPendiente(reason) ?? reintentoRef.current;
      const mensaje =
        reason instanceof Error
          ? reason.message
          : "Ocurrió un problema al analizar la información.";
      if (confirmacionRef.current) {
        pendienteRef.current = { tipo: "error", mensaje };
        return;
      }
      setError(mensaje);
      setEstado("error");
    } finally {
      if (secuencia === secuenciaRef.current) abortRef.current = null;
    }
  }

  function lanzar(): void {
    reintentoRef.current = undefined;
    setMensajeExito("");
    const actual = estimacionRef.current;
    void ejecutar({
      estimacionId: actual.id,
      analisis: structuredClone(actual.analisis),
    });
  }

  function iniciar(): void {
    if (abortRef.current || !completarAnalisis()) return;
    if (estimacionRef.current.requerimientos.length) {
      setAdvertirRegeneracion(true);
      return;
    }
    lanzar();
  }

  function confirmarRegeneracion(): void {
    if (!advertirRegeneracion || abortRef.current) return;
    setAdvertirRegeneracion(false);
    lanzar();
  }

  function solicitarCancelacion(): void {
    if (estado === "guardando" || estado === "generando") {
      confirmacionRef.current = true;
      setConfirmarCancelacion(true);
    } else {
      setEstado("cerrado");
    }
  }

  function cancelar(): void {
    detener();
    setConfirmarCancelacion(false);
    setEstado("cerrado");
    setAdvertirRegeneracion(false);
  }

  function seguirAnalizando(): void {
    confirmacionRef.current = false;
    setConfirmarCancelacion(false);
    const pendiente = pendienteRef.current;
    pendienteRef.current = null;
    if (pendiente?.tipo === "resultado" && snapshot)
      confirmarRespuesta(pendiente.respuesta, snapshot);
    else if (pendiente?.tipo === "error") {
      setError(pendiente.mensaje);
      setEstado("error");
    }
  }

  function reintentar(): void {
    if (!snapshot || abortRef.current) return;
    void ejecutar(structuredClone(snapshot));
  }

  return {
    estado,
    error,
    confirmarCancelacion,
    borradorGuardado,
    mensajeExito,
    ocupado,
    nombreProyecto: snapshot?.analisis.nombre ?? estimacion.analisis.nombre,
    totalNecesidades:
      snapshot?.analisis.necesidades.length ??
      estimacion.analisis.necesidades.length,
    iniciar,
    solicitarCancelacion,
    cerrar: solicitarCancelacion,
    cancelar,
    seguirAnalizando,
    reintentar,
    volverAlFormulario: cancelar,
    limpiarMensajeExito,
    advertirRegeneracion,
    confirmarRegeneracion,
    mantenerActuales: () => setAdvertirRegeneracion(false),
  };
}

/* ───────────── Tabla: filtros y totales ───────────── */

function useTabla() {
  const { estimacion, revisionSesion } = useEstimacion();
  const [filtros, setFiltros] = useState(crearFiltrosVacios);
  useEffect(() => {
    setFiltros(crearFiltrosVacios());
  }, [estimacion.id, revisionSesion]);

  const { requerimientos } = estimacion;
  const totales = useMemo(
    () => sumarRequerimientos(requerimientos),
    [requerimientos],
  );
  const visibles = useMemo(
    () => filtrarRequerimientos(requerimientos, filtros),
    [requerimientos, filtros],
  );
  return {
    requerimientos,
    totales,
    visibles,
    filtros,
    setFiltros,
    limpiarFiltros: () => setFiltros(crearFiltrosVacios()),
  };
}

/* ───────────── Edición: panel lateral y eliminación ───────────── */

type Seleccion =
  | { modo: "agregar" }
  | { modo: "detalle" | "editar"; id: string };

function useEdicion() {
  const {
    estimacion,
    revisionSesion,
    guardarRequerimiento,
    eliminarRequerimiento,
  } = useEstimacion();
  const { mostrarToast } = useToast();
  const [seleccion, setSeleccion] = useState<Seleccion | null>(null);
  const [eliminarId, setEliminarId] = useState<string | null>(null);
  const [eliminando, setEliminando] = useState(false);
  const [errorEliminacion, setErrorEliminacion] = useState("");

  useEffect(() => {
    setSeleccion(null);
    setEliminarId(null);
    setEliminando(false);
    setErrorEliminacion("");
  }, [estimacion.id, revisionSesion]);

  const { requerimientos } = estimacion;
  const codigoNuevo = codigoRequerimiento(estimacion.proximoCodigoRequerimiento);
  const seleccionado =
    seleccion && seleccion.modo !== "agregar"
      ? requerimientos.find((item) => item.id === seleccion.id)
      : undefined;
  const panel: EstadoPanelRequerimiento | null =
    seleccion?.modo === "agregar"
      ? { modo: "agregar" }
      : seleccion && seleccionado
        ? { modo: seleccion.modo, requerimiento: seleccionado }
        : null;
  const panelKey = !panel
    ? ""
    : panel.modo === "agregar"
      ? "agregar-" + codigoNuevo
      : panel.modo + "-" + panel.requerimiento.id;
  const requerimientoEliminar = requerimientos.find(
    (item) => item.id === eliminarId,
  );

  async function guardar(
    datos: BorradorRequerimiento,
    id?: string,
  ): Promise<void> {
    await guardarRequerimiento(datos, id);
  }
  function pedirEliminacion(id: string): void {
    setErrorEliminacion("");
    setEliminarId(id);
  }
  function cancelarEliminacion(): void {
    if (!eliminando) {
      setEliminarId(null);
      setErrorEliminacion("");
    }
  }
  async function confirmarEliminacion(): Promise<void> {
    if (!requerimientoEliminar || eliminando) return;
    const actual = requerimientoEliminar;
    setEliminando(true);
    setErrorEliminacion("");
    try {
      await eliminarRequerimiento(actual.id);
      setEliminarId(null);
      setSeleccion((actualPanel) =>
        actualPanel &&
        actualPanel.modo !== "agregar" &&
        actualPanel.id === actual.id
          ? null
          : actualPanel,
      );
      mostrarToast(actual.codigo + " eliminado");
    } catch (error: unknown) {
      setErrorEliminacion(
        error instanceof Error
          ? error.message
          : "No se pudo eliminar el requerimiento.",
      );
    } finally {
      setEliminando(false);
    }
  }

  return {
    panel,
    panelKey,
    codigoNuevo,
    agregar: () => setSeleccion({ modo: "agregar" }),
    ver: (id: string) => setSeleccion({ modo: "detalle", id }),
    editar: (id: string) => setSeleccion({ modo: "editar", id }),
    editarSeleccionado: () => {
      if (seleccionado) setSeleccion({ modo: "editar", id: seleccionado.id });
    },
    eliminarSeleccionado: () => {
      if (seleccionado) pedirEliminacion(seleccionado.id);
    },
    cerrar: () => setSeleccion(null),
    guardar,
    requerimientoEliminar,
    eliminando,
    errorEliminacion,
    pedirEliminacion,
    cancelarEliminacion,
    confirmarEliminacion,
  };
}

/* ───────────── Hook público ───────────── */

export function useRequerimientos() {
  return {
    generacion: useGeneracion(),
    tabla: useTabla(),
    edicion: useEdicion(),
  };
}

export type GeneracionRequerimientosControl = ReturnType<
  typeof useRequerimientos
>["generacion"];