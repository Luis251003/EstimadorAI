import { useCallback, useEffect, useRef, useState } from "react";
import { useEstimacion } from "@/hooks/useEstimacion";
import type { PasoExtraccion } from "@/models/Analisis/ExtraccionRequest";
import type {
  ExtraccionResponse,
  ResumenExtraccion,
} from "@/models/Analisis/ExtraccionResponse";
import { contarCamposCompletos } from "@/utils/analisisValidation";
import { validarDocumento } from "@/services/analisis/documentos";
import { extraccionService } from "@/services/analisis/extraccionService";

export type EstadoCargaDocumento =
  | "cerrado"
  | "seleccion"
  | "analizando"
  | "completado"
  | "error";

export function useCargaDocumento() {
  const { estimacion, revisionSesion, aplicarExtraccion, mostrarValidacion } =
    useEstimacion();
  const [estado, setEstado] = useState<EstadoCargaDocumento>("cerrado");
  const [archivo, setArchivo] = useState<File | null>(null);
  const [actualizarExtraidos, setActualizarExtraidos] = useState(false);
  const [paso, setPaso] = useState<PasoExtraccion>(0);
  const [mensajeError, setMensajeError] = useState("");
  const [confirmarCancelacion, setConfirmarCancelacion] = useState(false);
  const [resumen, setResumen] = useState<ResumenExtraccion | null>(null);
  const [revisionExtraccion, setRevisionExtraccion] = useState(0);

  const controlador = useRef<AbortController | null>(null);
  const confirmacionRef = useRef(false);
  const respuestaPendiente = useRef<ExtraccionResponse | null>(null);
  const proyectoActual = useRef(estimacion.id);
  const secuencia = useRef(0);

  proyectoActual.current = estimacion.id;

  const detener = useCallback(() => {
    secuencia.current += 1;
    controlador.current?.abort();
    controlador.current = null;
    confirmacionRef.current = false;
    respuestaPendiente.current = null;
  }, []);

  useEffect(() => {
    detener();
    setEstado("cerrado");
    setArchivo(null);
    setActualizarExtraidos(false);
    setResumen(null);
    setMensajeError("");
    setConfirmarCancelacion(false);
    setRevisionExtraccion(0);
    return detener;
  }, [estimacion.id, revisionSesion, detener]);

  const abrir = () => {
    setActualizarExtraidos(false);
    setMensajeError("");
    setResumen(null);
    setConfirmarCancelacion(false);
    setEstado("seleccion");
  };

  const cerrar = () => {
    if (estado === "analizando") {
      confirmacionRef.current = true;
      setConfirmarCancelacion(true);
      return;
    }
    if (estado !== "seleccion") detener();
    setMensajeError("");
    setEstado("cerrado");
  };

  const quitarArchivo = () => {
    setArchivo(null);
    setMensajeError("");
  };

  const seleccionarArchivo = (documento: File) => {
    quitarArchivo();
    try {
      validarDocumento(documento);
      setArchivo(documento);
    } catch (error) {
      setMensajeError(
        error instanceof Error
          ? error.message
          : "Selecciona un documento válido.",
      );
    }
  };

  const completar = (response: ExtraccionResponse) => {
    aplicarExtraccion(response);
    mostrarValidacion();
    setResumen(response.resumen);
    setRevisionExtraccion((revision) => revision + 1);
    setEstado("completado");
  };

  const analizar = async () => {
    if (!archivo || controlador.current) return;
    detener();
    const solicitud = secuencia.current;
    const proyecto = estimacion.id;
    const abort = new AbortController();
    controlador.current = abort;
    setMensajeError("");
    setPaso(0);
    setConfirmarCancelacion(false);
    setEstado("analizando");
    try {
      const response = await extraccionService.extraer(
        {
          documento: archivo,
          datosActuales: structuredClone(estimacion.analisis),
          ...(actualizarExtraidos
            ? { actualizarExtraidos: estimacion.extraidos.slice() }
            : {}),
        },
        {
          signal: abort.signal,
          onProgreso: (value) => {
            if (solicitud === secuencia.current) setPaso(value);
          },
        },
      );
      if (
        abort.signal.aborted ||
        solicitud !== secuencia.current ||
        proyecto !== proyectoActual.current
      )
        return;
      if (confirmacionRef.current) {
        respuestaPendiente.current = response;
        return;
      }
      completar(response);
    } catch (error: unknown) {
      if (abort.signal.aborted || solicitud !== secuencia.current) return;
      setMensajeError(
        error instanceof Error
          ? error.message
          : "Ocurrió un error al analizar el documento. Vuelve a intentarlo.",
      );
      setEstado("error");
    } finally {
      if (solicitud === secuencia.current) controlador.current = null;
    }
  };
  const cancelarAnalisis = () => {
    detener();
    setConfirmarCancelacion(false);
    setEstado("seleccion");
  };
  const cargarOtro = () => {
    quitarArchivo();
    setEstado("seleccion");
  };
  const seguirAnalizando = () => {
    confirmacionRef.current = false;
    setConfirmarCancelacion(false);
    if (respuestaPendiente.current) {
      const response = respuestaPendiente.current;
      respuestaPendiente.current = null;
      completar(response);
    }
  };
  return {
    estado,
    archivo,
    actualizarExtraidos,
    setActualizarExtraidos,
    hayDatosExtraidos: estimacion.extraidos.length > 0,
    paso,
    mensajeError,
    confirmarCancelacion,
    revisionExtraccion,
    resumen,
    camposLlenos: contarCamposCompletos(estimacion.analisis),
    abrir,
    cerrar,
    seleccionarArchivo,
    quitarArchivo,
    analizar,
    cancelarAnalisis,
    cargarOtro,
    seguirAnalizando,
  };
}

export type CargaDocumentoControl = ReturnType<typeof useCargaDocumento>;
