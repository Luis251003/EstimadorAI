import { useRef, useState } from "react";
import { DISCIPLINAS_RIESGO } from "@/config/riesgos";
import type {
  DisciplineHours,
  RiesgosRequest,
  RiskFactor,
} from "@/models/Factores/Riesgos/Riesgos";
import {
  crearHorasRiesgo,
  leerHorasRiesgo,
  totalPorRiesgo,
} from "@/utils/calculoRiesgos";

type Campo = "nombre" | keyof DisciplineHours;

export function useFormularioRiesgo(
  riesgo: RiskFactor | undefined,
  onSave: (request: RiesgosRequest) => Promise<void>,
  onClose: () => void,
) {
  const [nombre, setNombre] = useState(riesgo?.nombre ?? "");
  const [comentarios, setComentarios] = useState(riesgo?.comentarios ?? "");
  const [horas, setHoras] = useState(() => ({
    gestion: riesgo?.horas.gestion.toFixed(1) ?? "0.0",
    desarrollo: riesgo?.horas.desarrollo.toFixed(1) ?? "0.0",
    calidad: riesgo?.horas.calidad.toFixed(1) ?? "0.0",
    ito: riesgo?.horas.ito.toFixed(1) ?? "0.0",
  }));
  const [tocados, setTocados] = useState<Partial<Record<Campo, boolean>>>({});
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [confirmarSalida, setConfirmarSalida] = useState(false);
  const enCurso = useRef(false);
  const horasNumericas = crearHorasRiesgo();
  const horasInvalidas = new Set<keyof DisciplineHours>();
  for (const { id } of DISCIPLINAS_RIESGO) {
    const hora = leerHorasRiesgo(horas[id]);
    if (hora === null) horasInvalidas.add(id);
    else horasNumericas[id] = hora;
  }
  const modificado =
    nombre.trim() !== (riesgo?.nombre ?? "") ||
    comentarios.trim() !== (riesgo?.comentarios ?? "") ||
    horasInvalidas.size > 0 ||
    DISCIPLINAS_RIESGO.some(
      ({ id }) => horasNumericas[id] !== (riesgo?.horas[id] ?? 0),
    );
  const puedeGuardar =
    !guardando && Boolean(nombre.trim()) && !horasInvalidas.size;

  function tocar(campo: Campo) {
    setTocados((actual) => ({ ...actual, [campo]: true }));
  }
  function errorCampo(campo: Campo): string | undefined {
    if (!tocados[campo]) return undefined;
    if (campo === "nombre")
      return nombre.trim() ? undefined : "Este campo es obligatorio";
    return horasInvalidas.has(campo)
      ? "Ingresa un número mayor o igual a 0, con un decimal como máximo."
      : undefined;
  }
  function cambiarHora(id: keyof DisciplineHours, valor: string) {
    setHoras((actual) => ({ ...actual, [id]: valor }));
  }
  function solicitarCierre() {
    if (enCurso.current) return;
    if (modificado) setConfirmarSalida(true);
    else onClose();
  }
  async function guardar() {
    if (enCurso.current || !puedeGuardar) return;
    enCurso.current = true;
    setGuardando(true);
    setError("");
    try {
      const datos = { nombre, comentarios, horas: horasNumericas };
      await onSave(
        riesgo
          ? { accion: "editar", id: riesgo.id, datos }
          : { accion: "agregar", datos },
      );
      onClose();
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "No se pudo guardar el riesgo.",
      );
    } finally {
      enCurso.current = false;
      setGuardando(false);
    }
  }

  return {
    nombre,
    setNombre,
    comentarios,
    setComentarios,
    horas,
    cambiarHora,
    tocar,
    errorCampo,
    total: horasInvalidas.size ? null : totalPorRiesgo(horasNumericas),
    guardando,
    error,
    confirmarSalida,
    puedeGuardar,
    solicitarCierre,
    guardar,
    seguirEditando: () => setConfirmarSalida(false),
  };
}
