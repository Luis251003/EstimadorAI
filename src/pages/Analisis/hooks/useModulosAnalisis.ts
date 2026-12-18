import { useEffect, useRef, useState, type FocusEvent } from "react";
import type { DatosAnalisisResponseDTO } from "@/models/Analisis/DatosAnalisisResponseDTO";
import {
  necesidadCompleta,
  pendientesPorModulo,
  type ModuloAnalisis,
} from "@/utils/analisisValidation";
import {
  abiertosIniciales,
  debeAvanzarModulo,
  moduloDelCampo,
  siguienteModuloPendiente,
  type ControlModulo,
} from "@/pages/Analisis/utils/modulosAnalisis";

function crearEstado(datos: DatosAnalisisResponseDTO) {
  return {
    abiertos: abiertosIniciales(datos),
    pendientes: pendientesPorModulo(datos),
    tocados: [] as string[],
    necesidades: Object.fromEntries(
      datos.necesidades.map((necesidad) => [
        necesidad.id,
        necesidadCompleta(necesidad),
      ]),
    ),
    scroll: null as { modulo: ModuloAnalisis; revision: number } | null,
  };
}
export function useModulosAnalisis(
  datos: DatosAnalisisResponseDTO,
  proyectoId: string,
  revisionSesion: number,
  revisionExtraccion: number,
  validacionVisible: boolean,
) {
  const [estado, setEstado] = useState(() => crearEstado(datos));
  const datosRef = useRef(datos);
  datosRef.current = datos;
  const navegacionManualRef = useRef(false);
  useEffect(() => {
    const identificar = (event: PointerEvent) => {
      navegacionManualRef.current =
        event.target instanceof Element &&
        Boolean(event.target.closest("[data-module-toggle]"));
    };
    const limpiar = () => {
      navegacionManualRef.current = false;
    };
    document.addEventListener("pointerdown", identificar, true);
    document.addEventListener("pointerup", limpiar, true);
    document.addEventListener("pointercancel", limpiar, true);
    return () => {
      document.removeEventListener("pointerdown", identificar, true);
      document.removeEventListener("pointerup", limpiar, true);
      document.removeEventListener("pointercancel", limpiar, true);
    };
  }, []);
  useEffect(() => {
    setEstado(crearEstado(datosRef.current));
  }, [proyectoId, revisionSesion]);
  useEffect(() => {
    if (revisionExtraccion === 0) return;
    const actuales = datosRef.current;
    const abiertos = abiertosIniciales(actuales);
    const primero = ([1, 2, 3, 4] as const).find((modulo) => abiertos[modulo]);
    setEstado((prev) => ({
      ...crearEstado(actuales),
      abiertos: { ...abiertos, 5: prev.abiertos[5] },
      scroll: primero
        ? { modulo: primero, revision: (prev.scroll?.revision ?? 0) + 1 }
        : null,
    }));
  }, [revisionExtraccion]);
  useEffect(() => {
    if (!estado.scroll) return;
    const modulo = estado.scroll.modulo;
    const frame = requestAnimationFrame(() => {
      document
        .getElementById("analisis-modulo-" + modulo)
        ?.scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
            .matches
            ? "auto"
            : "smooth",
          block: "start",
        });
    });
    return () => cancelAnimationFrame(frame);
  }, [estado.scroll]);
  function evaluar(
    actuales: DatosAnalisisResponseDTO,
    modulo: ModuloAnalisis,
    ruta: string,
    navegacionManual = false,
  ) {
    const pendientes = pendientesPorModulo(actuales);
    setEstado((prev) => {
      const avanza = debeAvanzarModulo(
        prev.pendientes[modulo],
        pendientes[modulo],
        modulo,
        navegacionManual,
      );
      const siguiente = avanza
        ? siguienteModuloPendiente(actuales, modulo)
        : undefined;
      const abiertos = { ...prev.abiertos };
      if (avanza) {
        abiertos[modulo] = false;
        if (siguiente) abiertos[siguiente] = true;
      }
      return {
        ...prev,
        abiertos,
        pendientes: { ...prev.pendientes, [modulo]: pendientes[modulo] },
        tocados: prev.tocados.includes(ruta)
          ? prev.tocados
          : [...prev.tocados, ruta],
        necesidades:
          modulo === 3
            ? Object.fromEntries(
                actuales.necesidades.map((necesidad) => [
                  necesidad.id,
                  necesidadCompleta(necesidad),
                ]),
              )
            : prev.necesidades,
        scroll: siguiente
          ? { modulo: siguiente, revision: (prev.scroll?.revision ?? 0) + 1 }
          : prev.scroll,
      };
    });
  }
  function confirmarCampo(
    ruta: string,
    modulo: ModuloAnalisis,
    event: FocusEvent<HTMLDivElement>,
  ) {
    const siguiente = event.relatedTarget;
    const manual =
      navegacionManualRef.current &&
      siguiente instanceof Element &&
      Boolean(siguiente.closest("[data-module-toggle]"));
    evaluar(datosRef.current, modulo, ruta, manual);
  }
  function confirmarCambio(
    actuales: DatosAnalisisResponseDTO,
    campo: keyof DatosAnalisisResponseDTO,
    ruta: string,
  ) {
    datosRef.current = actuales;
    evaluar(actuales, moduloDelCampo(campo), ruta);
  }
  function control(modulo: ModuloAnalisis): ControlModulo {
    return {
      expanded: estado.abiertos[modulo],
      pendingCount: estado.pendientes[modulo],
      onToggle: () =>
        setEstado((prev) => ({
          ...prev,
          abiertos: { ...prev.abiertos, [modulo]: !prev.abiertos[modulo] },
        })),
    };
  }
  return {
    control,
    confirmarCampo,
    confirmarCambio,
    necesidadesCompletas: estado.necesidades,
    campoValidado: (ruta: string) =>
      validacionVisible || estado.tocados.includes(ruta),
  };
}
