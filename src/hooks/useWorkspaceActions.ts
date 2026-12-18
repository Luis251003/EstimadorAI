import { pestanaFactores } from "@/config/pestanasFactores";
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useEstimacion } from "@/hooks/useEstimacion";
import { useToast } from "@/hooks/useToast";
import type { Borrador } from "@/models/Borradores/Borrador";
import { PESTANAS_DIAS_GESTION } from "@/config/gestion";
import { routeDefinitions } from "@/routes/routeDefinitions";
import { cerrarSesion } from "@/services/usuario/authService";

export type WorkspaceAction = "new" | "drafts" | "logout" | { path: string };
const MENSAJE_BORRADOR_GUARDADO = "Borrador guardado correctamente.";

export function useWorkspaceActions() {
  const {
    estimacion,
    cambiosSinGuardar,
    guardando,
    nuevaEstimacion,
    guardarBorrador,
    cargarBorrador,
    eliminarBorrador,
    descartarCambios,
  } = useEstimacion();
  const navigate = useNavigate();
  const { mostrarToast } = useToast();
  const [pending, setPending] = useState<WorkspaceAction | null>(null);
  const [draftsOpen, setDraftsOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!cambiosSinGuardar) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [cambiosSinGuardar]);
  const perform = useCallback(
    (action: WorkspaceAction) => {
      if (typeof action === "object") navigate(action.path);
      else if (action === "drafts") setDraftsOpen(true);
      else if (action === "logout") {
        cerrarSesion();
        navigate("/login", { replace: true });
      } else {
        nuevaEstimacion();
        navigate("/analisis");
      }
    },
    [nuevaEstimacion, navigate],
  );
  function request(action: WorkspaceAction) {
    setError("");
    if (cambiosSinGuardar) setPending(action);
    else perform(action);
  }
  async function saveDraft() {
    if (guardando) return;
    try {
      await guardarBorrador();
      mostrarToast(MENSAJE_BORRADOR_GUARDADO);
    } catch (reason: unknown) {
      mostrarToast(
        reason instanceof Error
          ? reason.message
          : "No se pudo guardar el borrador.",
      );
    }
  }
  async function saveAndContinue() {
    if (!pending || saving) return;
    const action = pending;
    setSaving(true);
    setError("");
    try {
      await guardarBorrador();
      mostrarToast(MENSAJE_BORRADOR_GUARDADO);
      setPending(null);
      perform(action);
    } catch (reason: unknown) {
      setError(
        reason instanceof Error
          ? reason.message
          : "No se pudo guardar el borrador.",
      );
    } finally {
      setSaving(false);
    }
  }
  function discardAndContinue() {
    if (!pending || saving) return;
    const action = pending;
    descartarCambios();
    setPending(null);
    setError("");
    perform(action);
  }
  function cancel() {
    if (!saving) {
      setPending(null);
      setError("");
    }
  }
  function load(draft: Borrador) {
    cargarBorrador(draft);
    setDraftsOpen(false);
    if (draft.estimacion.etapaActual === "factores") {
      navigate(pestanaFactores("estaticos").path);
      return;
    }
    if (draft.estimacion.etapaActual === "dias-gestion") {
      const tab = PESTANAS_DIAS_GESTION.find(
        (item) => item.id === draft.estimacion.pestanaDiasGestion,
      );
      navigate(tab?.path ?? PESTANAS_DIAS_GESTION[0].path);
      return;
    }
    navigate(
      routeDefinitions.find(
        (route) => route.id === draft.estimacion.etapaActual,
      )?.path ?? "/analisis",
    );
  }
  function deleteDraft(id: string) {
    if (eliminarBorrador(id)) navigate("/analisis", { replace: true });
  }
  return {
    pending,
    draftsOpen,
    saving,
    error,
    request,
    saveDraft,
    saveAndContinue,
    discardAndContinue,
    cancel,
    load,
    deleteDraft,
    currentDraftId: estimacion.id,
    closeDrafts: () => setDraftsOpen(false),
  };
}
