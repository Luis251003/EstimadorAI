import { useRef, useState } from "react";
import type {
  BorradorRequerimiento,
  Requerimiento,
} from "@/models/Requerimientos/Requerimiento";
import { validarRequerimiento } from "@/utils/calculoRequerimientos";
import {
  datosFormulario,
  formularioModificado,
  nombreRepetido,
} from "@/pages/Requerimientos/utils/requerimientoForm";

type Campo = keyof BorradorRequerimiento;

export function useFormularioRequerimiento(
  requerimiento: Requerimiento | undefined,
  requerimientos: readonly Requerimiento[],
  onSave: (datos: BorradorRequerimiento, id?: string) => Promise<void>,
  onClose: () => void,
) {
  const [iniciales] = useState(() => datosFormulario(requerimiento));
  const [datos, setDatos] = useState(() => datosFormulario(requerimiento));
  const [tocados, setTocados] = useState<Campo[]>([]);
  const [intentado, setIntentado] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [confirmarSalida, setConfirmarSalida] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const guardandoRef = useRef(false);
  const faltantes = validarRequerimiento(datos, iniciales.plataforma);
  const modificado = formularioModificado(datos, iniciales);
  const valido = faltantes.length === 0;
  const repetido = nombreRepetido(
    datos.nombre,
    requerimientos,
    requerimiento?.id,
  );
  const puedeGuardar = valido && modificado && !guardando;

  function cambiar<K extends Campo>(
    campo: K,
    valor: BorradorRequerimiento[K],
  ): void {
    if (guardandoRef.current) return;
    setDatos((actual) => ({ ...actual, [campo]: valor }));
    setError("");
  }
  function tocar(campo: Campo): void {
    setTocados((actual) =>
      actual.includes(campo) ? actual : [...actual, campo],
    );
  }
  function campoConError(campo: Campo): boolean {
    return (intentado || tocados.includes(campo)) && faltantes.includes(campo);
  }
  function solicitarCierre(): void {
    if (guardandoRef.current) return;
    if (modificado) setConfirmarSalida(true);
    else onClose();
  }
  function descartar(): void {
    setConfirmarSalida(false);
    onClose();
  }
  function seguirEditando(): void {
    setConfirmarSalida(false);
  }
  async function guardar(): Promise<void> {
    if (guardandoRef.current) return;
    setIntentado(true);
    if (!valido) {
      const primero = faltantes[0];
      if (primero)
        formRef.current
          ?.querySelector<HTMLElement>('[data-field="' + primero + '"]')
          ?.focus();
      return;
    }
    if (!modificado) return;
    guardandoRef.current = true;
    setGuardando(true);
    setError("");
    try {
      await onSave(structuredClone(datos), requerimiento?.id);
      onClose();
    } catch (reason: unknown) {
      setError(
        reason instanceof Error
          ? reason.message
          : "No se pudo guardar el requerimiento.",
      );
    } finally {
      guardandoRef.current = false;
      setGuardando(false);
    }
  }
  return {
    datos,
    iniciales,
    formRef,
    guardando,
    error,
    confirmarSalida,
    puedeGuardar,
    repetido,
    cambiar,
    tocar,
    campoConError,
    guardar,
    solicitarCierre,
    descartar,
    seguirEditando,
  };
}