import { useRef, useState } from "react";
import ConfirmarEliminacion from "@/components/Modal/ConfirmarEliminacion";
import { ETIQUETA_DISCIPLINA_TABLA } from "@/config/rolesCostos";
import type { RolRow } from "@/models/RolesCostos/RolesCostos";
import {
  formatearHoras,
  formatearPorcentajeRol,
} from "@/utils/formatosEstimacion";

export default function EliminarRolModal({
  fila,
  onClose,
  onConfirm,
  esUnico = false,
  pendiente = false,
}: {
  fila: RolRow;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  esUnico?: boolean;
  pendiente?: boolean;
}) {
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState("");
  const enCurso = useRef(false);
  const { rol, horasAsignadas } = fila;
  const porcentaje = formatearPorcentajeRol(rol.porcentaje);

  async function eliminar() {
    if (enCurso.current) return;
    enCurso.current = true;
    setOcupado(true);
    setError("");
    try {
      await onConfirm();
    } catch (reason: unknown) {
      setError(
        reason instanceof Error
          ? reason.message
          : "No se pudo eliminar el rol.",
      );
    } finally {
      enCurso.current = false;
      setOcupado(false);
    }
  }

  return (
    <ConfirmarEliminacion
      titulo={`¿Eliminar rol «${rol.nombre}»?`}
      alertdialog
      className="roles-delete-modal"
      ocupado={ocupado}
      error={error}
      onClose={onClose}
      onConfirm={() => void eliminar()}
    >
      Se eliminará este perfil de {ETIQUETA_DISCIPLINA_TABLA[rol.disciplina]} (
      {pendiente
        ? porcentaje
        : `${porcentaje} · ${formatearHoras(horasAsignadas)}`}
      ).
      {esUnico
        ? ""
        : " Recuerda reasignar ese porcentaje entre los roles restantes para mantener el 100%."}
    </ConfirmarEliminacion>
  );
}
