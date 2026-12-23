import { useState } from "react";
import { useToast } from "@/hooks/useToast";

type Panel = { modo: "agregar" } | { modo: "editar" | "detalle"; id: string };

export function useAccionesDirectas<T extends { id: string }>(
  filas: readonly T[],
  eliminar: (id: string) => Promise<void>,
  mensaje: (fila: T) => string,
) {
  const { mostrarToast } = useToast();
  const [panel, abrir] = useState<Panel | null>(null);
  const [eliminarId, solicitar] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState("");
  const seleccionado =
    panel && "id" in panel
      ? filas.find((item) => item.id === panel.id)
      : undefined;
  const paraEliminar = filas.find((item) => item.id === eliminarId);
  const cerrar = () => abrir(null);
  const acciones = {
    eliminarId,
    onVer: (id: string) => abrir({ modo: "detalle", id }),
    onEditar: (id: string) => abrir({ modo: "editar", id }),
    onEliminar: (id: string) => {
      setError("");
      solicitar(id);
    },
  };

  async function confirmar() {
    if (!paraEliminar || ocupado) return;
    setOcupado(true);
    setError("");
    try {
      await eliminar(paraEliminar.id);
      solicitar(null);
      cerrar();
      mostrarToast(mensaje(paraEliminar));
    } catch (e: unknown) {
      setError(
        e instanceof Error ? e.message : "No se pudo eliminar el registro.",
      );
    } finally {
      setOcupado(false);
    }
  }
  return {
    acciones,
    panel,
    seleccionado,
    paraEliminar,
    cerrar,
    agregar: () => abrir({ modo: "agregar" }),
    modal: {
      ocupado,
      error,
      onClose: () => solicitar(null),
      onConfirm: () => void confirmar(),
    },
    detalle: {
      onClose: cerrar,
      onEdit: () => seleccionado && acciones.onEditar(seleccionado.id),
      onDelete: () => seleccionado && acciones.onEliminar(seleccionado.id),
    },
  };
}
