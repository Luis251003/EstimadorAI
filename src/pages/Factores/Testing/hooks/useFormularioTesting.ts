import { useRef, useState } from "react";
import { MAX_NOMBRE_TESTING } from "@/config/testing";
import type {
  ActividadTesting,
  MetodoTesting,
  TestingRequest,
} from "@/models/Factores/Testing/Testing";
import { testingService } from "@/services/factores/testingService";
import {
  calcularTesting,
  parametroTestingValido,
} from "@/utils/calculoTesting";

type Campo = "nombre" | "metodo" | "parametro";

export function useFormularioTesting(
  actividad: ActividadTesting | undefined,
  actividades: readonly ActividadTesting[],
  base: number | null,
  onSave: (request: TestingRequest) => Promise<void>,
  onClose: () => void,
) {
  const [sugerencia] = useState(() =>
    actividad ? "" : String(testingService.sugerirHorasFijas()),
  );
  const [inicial] = useState(() => ({
    nombre: actividad?.nombre ?? "",
    metodo: actividad?.metodo ?? "fijo",
    parametro: actividad ? String(actividad.parametro) : sugerencia,
    comentario: actividad?.comentario ?? "",
  }));
  const [datos, setDatos] = useState(inicial);
  const [tocados, setTocados] = useState<Partial<Record<Campo, boolean>>>({});
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [confirmarSalida, setConfirmarSalida] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const guardandoRef = useRef(false);

  const referencia = actividades.find((item) => item.referenciaUat1);
  const admiteUat1 = Boolean(referencia && referencia.id !== actividad?.id);
  const parametro = datos.parametro.trim()
    ? Number(datos.parametro)
    : Number.NaN;
  const invalidos: Campo[] = [];
  if (!datos.nombre.trim() || datos.nombre.trim().length > MAX_NOMBRE_TESTING)
    invalidos.push("nombre");
  if (datos.metodo === "uat1" && !admiteUat1) invalidos.push("metodo");
  if (!parametroTestingValido(datos.metodo, parametro))
    invalidos.push("parametro");

  const normalizados = {
    ...datos,
    nombre: datos.nombre.trim(),
    comentario: datos.comentario.trim(),
    parametro,
  };
  const modificado =
    datos.nombre !== inicial.nombre ||
    datos.metodo !== inicial.metodo ||
    datos.parametro !== inicial.parametro ||
    datos.comentario !== inicial.comentario;
  const cambioValido =
    !actividad ||
    normalizados.nombre !== actividad.nombre ||
    normalizados.metodo !== actividad.metodo ||
    normalizados.parametro !== actividad.parametro ||
    normalizados.comentario !== actividad.comentario;
  const filaCandidata = {
    id: actividad?.id ?? "",
    metodo: datos.metodo,
    parametro,
    referenciaUat1: actividad?.referenciaUat1 ?? false,
  };
  const vistaPrevia = actividad
    ? actividades.map((item) =>
        item.id === actividad.id ? filaCandidata : item,
      )
    : [...actividades, filaCandidata];
  const calculo = calcularTesting(vistaPrevia, base).filas.find(
    (fila) => fila.id === filaCandidata.id,
  );

  function cambiar(
    campo: "nombre" | "parametro" | "comentario",
    valor: string,
  ) {
    setDatos((actual) => ({ ...actual, [campo]: valor }));
    setError("");
  }
  function cambiarMetodo(metodo: MetodoTesting) {
    if (metodo === datos.metodo) return;
    setDatos((actual) => ({
      ...actual,
      metodo,
      parametro: metodo === "fijo" ? sugerencia : "",
    }));
    setTocados((actual) => ({ ...actual, parametro: false }));
    setError("");
  }
  function tocar(campo: Campo) {
    setTocados((actual) => ({ ...actual, [campo]: true }));
  }
  function solicitarCierre() {
    if (guardandoRef.current) return;
    if (modificado) setConfirmarSalida(true);
    else onClose();
  }
  async function guardar() {
    if (guardandoRef.current) return;
    if (invalidos.length) {
      setTocados({ nombre: true, metodo: true, parametro: true });
      const campo = formRef.current?.elements.namedItem(invalidos[0] ?? "");
      if (campo instanceof HTMLElement) campo.focus();
      return;
    }
    if (!cambioValido) return;
    guardandoRef.current = true;
    setGuardando(true);
    setError("");
    try {
      await onSave(
        actividad
          ? { accion: "editar", id: actividad.id, datos: normalizados }
          : { accion: "agregar", datos: normalizados },
      );
      onClose();
    } catch (fallo: unknown) {
      // TODO: confirmar el texto de error al guardar Testing.
      setError(
        fallo instanceof Error
          ? fallo.message
          : "No se pudo guardar la actividad.",
      );
    } finally {
      guardandoRef.current = false;
      setGuardando(false);
    }
  }

  return {
    datos,
    calculo,
    referencia,
    admiteUat1,
    cambiar,
    cambiarMetodo,
    tocar,
    formRef,
    guardar,
    campoConError: (campo: Campo) =>
      Boolean(tocados[campo] && invalidos.includes(campo)),
    puedeGuardar: !guardando && !invalidos.length && cambioValido,
    guardando,
    error,
    confirmarSalida,
    solicitarCierre,
    seguirEditando: () => setConfirmarSalida(false),
  };
}
