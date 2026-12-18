import { useEffect, useMemo, useState } from "react";
import { useEstimacion } from "@/hooks/useEstimacion";
import { useToast } from "@/hooks/useToast";
import type { DatosFactor, GrupoFactor } from "@/models/Factores/Factor";
import type { EstadoPanelFactor } from "@/pages/Factores/components/PanelFactor";
import { calcularFactor } from "@/utils/calculoFactores";
import { sumarRequerimientos } from "@/utils/calculoRequerimientos";

type SeleccionFactor =
  | { modo: "agregar"; grupo: GrupoFactor }
  | { modo: "detalle" | "editar"; id: string };

export function useFactores(habilitado = true) {
  const {
    estimacion,
    calculoFactores,
    revisionSesion,
    inicializarFactores,
    guardarFactor,
    eliminarFactor,
  } = useEstimacion();
  const { mostrarToast } = useToast();
  const [seleccion, setSeleccion] = useState<SeleccionFactor | null>(null);
  const [eliminarId, setEliminarId] = useState<string | null>(null);
  const [eliminando, setEliminando] = useState(false);
  const [errorEliminacion, setErrorEliminacion] = useState("");
  const [cargando, setCargando] = useState(false);
  const [errorInicializacion, setErrorInicializacion] = useState("");
  const [reintento, setReintento] = useState(0);
  const {
    esfuerzo: base,
    cantidad,
    validos,
  } = useMemo(
    () =>
      sumarRequerimientos(
        estimacion.requerimientos,
        estimacion.analisis.lenguaje,
      ),
    [estimacion.requerimientos, estimacion.analisis.lenguaje],
  );
  const basePendiente = cantidad === 0 || validos !== cantidad;
  const puedeInicializar = habilitado && !basePendiente;

  useEffect(() => {
    setSeleccion(null);
    setEliminarId(null);
    setEliminando(false);
    setErrorEliminacion("");
    setErrorInicializacion("");
  }, [estimacion.id, revisionSesion]);

  useEffect(() => {
    if (!puedeInicializar || estimacion.factoresInicializados) {
      setCargando(false);
      return;
    }
    let activo = true;
    setCargando(true);
    setErrorInicializacion("");
    void inicializarFactores()
      .catch((error: unknown) => {
        // TODO: confirmar el texto de error de inicialización, no definido en las capturas.
        if (activo)
          setErrorInicializacion(
            error instanceof Error
              ? error.message
              : "No se pudieron cargar los factores.",
          );
      })
      .finally(() => {
        if (activo) setCargando(false);
      });
    return () => {
      activo = false;
    };
  }, [
    puedeInicializar,
    estimacion.id,
    revisionSesion,
    estimacion.factoresInicializados,
    inicializarFactores,
    reintento,
  ]);

  const factores = estimacion.factores;
  const totales = calculoFactores.comunes;
  const comunes = useMemo(
    () => factores.filter((factor) => factor.grupo === "comunes"),
    [factores],
  );
  const especificos = useMemo(
    () => factores.filter((factor) => factor.grupo === "especificos"),
    [factores],
  );
  const seleccionado =
    seleccion && seleccion.modo !== "agregar"
      ? factores.find((factor) => factor.id === seleccion.id)
      : undefined;
  const panel: EstadoPanelFactor | null =
    seleccion?.modo === "agregar"
      ? { modo: "agregar", grupo: seleccion.grupo }
      : seleccion && seleccionado
        ? { modo: seleccion.modo, factor: seleccionado }
        : null;
  const factorEliminar = factores.find((factor) => factor.id === eliminarId);
  const calculoEliminar = factorEliminar
    ? calcularFactor(factorEliminar, base)
    : null;

  async function guardar(datos: DatosFactor, id?: string): Promise<void> {
    await guardarFactor(datos, id);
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
    if (!factorEliminar || eliminando) return;
    const actual = factorEliminar;
    setEliminando(true);
    setErrorEliminacion("");
    try {
      await eliminarFactor(actual.id);
      setEliminarId(null);
      setSeleccion((actualPanel) =>
        actualPanel &&
        actualPanel.modo !== "agregar" &&
        actualPanel.id === actual.id
          ? null
          : actualPanel,
      );
      // TODO: confirmar el texto propuesto para el toast de eliminación.
      mostrarToast("«" + actual.nombre + "» eliminado");
    } catch (error: unknown) {
      // TODO: confirmar el texto del error de eliminación, no definido en las capturas.
      setErrorEliminacion(
        error instanceof Error
          ? error.message
          : "No se pudo eliminar el factor. Inténtalo de nuevo.",
      );
    } finally {
      setEliminando(false);
    }
  }

  return {
    factores,
    base,
    totales,
    comunes,
    especificos,
    basePendiente,
    cargando:
      puedeInicializar &&
      (cargando || (!estimacion.factoresInicializados && !errorInicializacion)),
    listo: !basePendiente && estimacion.factoresInicializados,
    errorInicializacion: basePendiente ? "" : errorInicializacion,
    reintentarInicializacion: () => setReintento((valor) => valor + 1),
    panel,
    guardar,
    agregar: (grupo: GrupoFactor) => setSeleccion({ modo: "agregar", grupo }),
    ver: (id: string) => setSeleccion({ modo: "detalle", id }),
    editar: (id: string) => setSeleccion({ modo: "editar", id }),
    editarSeleccionado: () => {
      if (seleccionado) setSeleccion({ modo: "editar", id: seleccionado.id });
    },
    eliminarSeleccionado: () => {
      if (seleccionado) pedirEliminacion(seleccionado.id);
    },
    cerrarPanel: () => setSeleccion(null),
    factorEliminar,
    calculoEliminar,
    eliminando,
    errorEliminacion,
    pedirEliminacion,
    cancelarEliminacion,
    confirmarEliminacion,
  };
}
