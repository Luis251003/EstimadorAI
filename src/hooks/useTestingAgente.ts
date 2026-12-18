import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import { TESTING_USE_MOCK } from "@/config/services";
import type { EstadoEstimacion } from "@/models/Estimacion/EstadoEstimacion";
import type { EvaluacionTesting } from "@/models/Factores/TestingResponseDTO";
import { solicitarTesting } from "@/services/testingAgenteService";
import { crearEntradaTesting, huellaTesting } from "@/utils/testingMapper";

interface Peticion {
  controller: AbortController;
  promesa: Promise<void>;
  continuar?: () => void;
}

// Vive en el proveedor de la estimación, independientemente de la pestaña abierta.
export function useTestingAgente(guardando: RefObject<boolean>) {
  const [errorTesting, setError] = useState("");
  const pendiente = useRef<Peticion | null>(null);

  const cancelarTesting = useCallback((restaurada?: EstadoEstimacion) => {
    pendiente.current?.controller.abort();
    pendiente.current?.continuar?.();
    pendiente.current = null;
    const interrumpida =
      !TESTING_USE_MOCK &&
      restaurada?.estadosEtapas.requerimientos === "completada" &&
      !restaurada.testingInicializado;
    setError(
      interrumpida
        ? "Este borrador no tiene una evaluación de Testing vigente. Reintenta para generarla."
        : "",
    );
  }, []);

  useEffect(() => cancelarTesting, [cancelarTesting]);

  const liberarTesting = useCallback(
    () => pendiente.current?.continuar?.(),
    [],
  );

  const iniciarTesting = useCallback(
    (
      estado: EstadoEstimacion,
      aplicar: (resultado: EvaluacionTesting) => void,
    ): Promise<void> => {
      if (
        TESTING_USE_MOCK ||
        estado.testingInicializado ||
        estado.estadosEtapas.requerimientos !== "completada"
      )
        return Promise.resolve();
      if (pendiente.current) return pendiente.current.promesa;
      setError("");
      const controller = new AbortController();
      const { signal } = controller;
      async function ejecutar() {
        const entrada = crearEntradaTesting(estado);
        const [respuesta, huella] = await Promise.all([
          solicitarTesting(entrada, signal),
          huellaTesting(entrada),
        ]);
        // Evita invalidar el snapshot de un guardado manual concurrente.
        while (guardando.current && !signal.aborted) {
          await new Promise<void>((resolve) => {
            if (pendiente.current) pendiente.current.continuar = resolve;
          });
        }
        if (!signal.aborted) aplicar({ respuesta, huella });
      }
      const promesa = ejecutar()
        .catch((error: unknown) => {
          if (!signal.aborted)
            setError(
              error instanceof Error
                ? error.message
                : "No se pudo cargar Testing.",
            );
        })
        .finally(() => {
          if (pendiente.current?.controller === controller)
            pendiente.current = null;
        });
      pendiente.current = { controller, promesa };
      return promesa;
    },
    [guardando],
  );

  return { errorTesting, iniciarTesting, cancelarTesting, liberarTesting };
}
