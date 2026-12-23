import { useRef, useState } from "react";
import { PORCENTAJE_BASE_MAXIMO } from "@/config/factores";
import type {
  DatosFactor,
  Factor,
  GrupoFactor,
} from "@/models/Factores/Factor";
import { sumaDistribucionValida, validarFactor } from "@/utils/calculoFactores";
import {
  crearFormularioFactor,
  datosFactorFormulario,
  factorFormularioModificado,
  porcentajeEquipoValido,
  type FormularioFactor,
} from "@/pages/Factores/ComunesEspecificos/utils/factorFormulario";

export function useFormularioFactor(
  grupo: GrupoFactor,
  factor: Factor | undefined,
  onSave: (datos: DatosFactor, id?: string) => Promise<void>,
  onClose: () => void,
) {
  const [iniciales] = useState(() => crearFormularioFactor(grupo, factor));
  const [formulario, setFormulario] = useState(iniciales);
  const [tocados, setTocados] = useState<(keyof DatosFactor)[]>([]);
  const [intentado, setIntentado] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [confirmarSalida, setConfirmarSalida] = useState(false);
  const guardandoRef = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const datos = datosFactorFormulario(formulario);
  const faltantes = validarFactor(datos);
  const modificado = factorFormularioModificado(formulario, iniciales);
  const distribucionValida =
    porcentajeEquipoValido(datos.porcentajeDesarrollo) &&
    porcentajeEquipoValido(datos.porcentajeCalidad) &&
    sumaDistribucionValida(datos.porcentajeDesarrollo, datos.porcentajeCalidad);
  const puedeGuardar = faltantes.length === 0 && modificado && !guardando;

  function cambiar<K extends keyof FormularioFactor>(
    campo: K,
    valor: FormularioFactor[K],
  ): void {
    if (guardandoRef.current) return;
    setFormulario((actual) => ({ ...actual, [campo]: valor }));
    setError("");
  }
  function tocar(campo: keyof DatosFactor): void {
    setTocados((actual) =>
      actual.includes(campo) ? actual : [...actual, campo],
    );
  }
  function campoConError(campo: keyof DatosFactor): boolean {
    return (intentado || tocados.includes(campo)) && faltantes.includes(campo);
  }
  function mensajeError(
    campo: "porcentajeBase" | "porcentajeDesarrollo" | "porcentajeCalidad",
  ): string {
    if (formulario[campo].trim() === "") return "Este campo es obligatorio";
    // TODO: confirmar los textos de validación de rango y precisión, no presentes en las capturas.
    return campo === "porcentajeBase"
      ? `Ingresa un porcentaje entre 0 y ${PORCENTAJE_BASE_MAXIMO}.`
      : "Ingresa un porcentaje entre 0 y 100.";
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
    if (faltantes.length) {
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
      await onSave(structuredClone(datos), factor?.id);
      onClose();
    } catch (reason: unknown) {
      // TODO: confirmar el texto alternativo de error de guardado.
      setError(
        reason instanceof Error
          ? reason.message
          : "No se pudo guardar el factor.",
      );
    } finally {
      guardandoRef.current = false;
      setGuardando(false);
    }
  }
  return {
    formulario,
    datos,
    formRef,
    guardando,
    error,
    confirmarSalida,
    puedeGuardar,
    distribucionValida,
    cambiar,
    tocar,
    campoConError,
    mensajeError,
    solicitarCierre,
    descartar,
    seguirEditando,
    guardar,
  };
}
