import type { IncidenciaBorrador } from "@/models/Borradores/BorradorResponse";
import { useEffect, useState } from "react";
import { borradoresService } from "@/services/borrador/borradoresService";
import type { Borrador } from "@/models/Borradores/Borrador";

export type DraftItem = Borrador | IncidenciaBorrador;

function fecha(item: DraftItem) {
  return item.actualizadoEn ? Date.parse(item.actualizadoEn) : -Infinity;
}

type DraftState =
  | { status: "loading"; items: Borrador[] }
  | { status: "success"; items: DraftItem[] }
  | { status: "error"; items: Borrador[]; message: string };
export function useBorradores(query: string) {
  const [state, setState] = useState<DraftState>({
    status: "loading",
    items: [],
  });
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setState({ status: "loading", items: [] });
    void borradoresService
      .listar({ consulta: query }, controller.signal)
      .then(({ borradores, incidencias = [] }) => {
        if (!controller.signal.aborted)
          setState({
            status: "success",
            items: [...borradores, ...incidencias].sort(
              (a, b) => fecha(b) - fecha(a),
            ),
          });
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted)
          setState({
            status: "error",
            items: [],
            message:
              error instanceof Error
                ? error.message
                : "No se pudieron cargar los borradores.",
          });
      });
    return () => controller.abort();
  }, [query, revision]);
  return {
    state,
    eliminarIncompatible: borradoresService.eliminarIncompatible,
    retry: () => setRevision((value) => value + 1),
  };
}
