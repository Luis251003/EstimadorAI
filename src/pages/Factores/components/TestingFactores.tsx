import { useEffect, useRef, useState } from "react";
import Button from "@/components/Button/Button";
import EmptyState from "@/components/EmptyState/EmptyState";
import Icon from "@/components/Icon/Icon";
import { useEstimacion } from "@/hooks/useEstimacion";
import { TESTING_USE_MOCK } from "@/config/services";
import { useToast } from "@/hooks/useToast";
import ConfirmarEliminacion from "@/components/Modal/ConfirmarEliminacion";
import PanelTesting from "@/pages/Factores/components/PanelTesting";
import TablaActividadesTesting from "@/pages/Factores/components/TablaActividadesTesting";
import { formatearHorasFactor } from "@/pages/Factores/utils/formatosFactores";
import "@/pages/Factores/TestingFactores.css";

type Seleccion =
  | { modo: "agregar" }
  | { modo: "detalle" | "editar"; id: string };

export default function TestingFactores({
  base,
  habilitada,
}: {
  base: number | null;
  habilitada: boolean;
}) {
  const {
    estimacion,
    calculoFactores,
    guardando,
    guardarTesting,
    errorTesting,
  } = useEstimacion();
  const { mostrarToast } = useToast();
  const [seleccion, seleccionar] = useState<Seleccion | null>(null);
  const [eliminarId, setEliminarId] = useState<string | null>(null);
  const [eliminando, setEliminando] = useState(false);
  const [errorEliminacion, setErrorEliminacion] = useState("");
  const [errorLocal, setErrorInicio] = useState("");
  const errorInicio = errorTesting || errorLocal;
  const iniciando = useRef(false);
  const esperandoDesde = useRef<number | null>(null);
  const actividades = estimacion.actividadesTesting;
  const iniciado = estimacion.testingInicializado;

  useEffect(() => {
    if (!import.meta.env.DEV || TESTING_USE_MOCK) return;
    if (
      errorInicio ||
      estimacion.estadosEtapas.requerimientos !== "completada"
    ) {
      esperandoDesde.current = null;
    } else if (!iniciado) {
      esperandoDesde.current ??= performance.now();
    } else {
      const ms =
        esperandoDesde.current === null
          ? 0
          : performance.now() - esperandoDesde.current;
      console.info("[Testing F4] Tabla disponible", {
        esperaEnPestanaMs: Math.round(ms),
      });
      esperandoDesde.current = null;
    }
  }, [iniciado, errorInicio, estimacion.estadosEtapas.requerimientos]);

  useEffect(() => {
    if (
      !TESTING_USE_MOCK ||
      !habilitada ||
      iniciado ||
      guardando ||
      iniciando.current ||
      errorInicio
    )
      return;
    iniciando.current = true;
    void guardarTesting({ accion: "inicializar" })
      .catch((error: unknown) => {
        setErrorInicio(
          error instanceof Error ? error.message : "No se pudo cargar Testing.",
        );
      })
      .finally(() => {
        iniciando.current = false;
      });
  }, [habilitada, iniciado, guardando, errorInicio, guardarTesting]);

  const calculo = calculoFactores.testing;
  const seleccionada =
    seleccion && seleccion.modo !== "agregar"
      ? actividades.find((item) => item.id === seleccion.id)
      : undefined;
  const panel =
    seleccion?.modo === "agregar"
      ? seleccion
      : seleccion && seleccionada
        ? { modo: seleccion.modo, actividad: seleccionada }
        : null;
  const paraEliminar = actividades.find((item) => item.id === eliminarId);
  const hayDependientes = actividades.some((item) => item.metodo === "uat1");
  const botonAgregar = (
    <Button
      variant="primary"
      icon="plus"
      onClick={() => seleccionar({ modo: "agregar" })}
    >
      Agregar testing
    </Button>
  );

  function pedirEliminacion(id: string) {
    setErrorEliminacion("");
    setEliminarId(id);
  }
  async function confirmarEliminacion() {
    if (!paraEliminar || eliminando) return;
    setEliminando(true);
    setErrorEliminacion("");
    try {
      await guardarTesting({ accion: "eliminar", id: paraEliminar.id });
      setEliminarId(null);
      seleccionar((actual) =>
        actual && actual.modo !== "agregar" && actual.id === paraEliminar.id
          ? null
          : actual,
      );
      // TODO: confirmar el texto del toast al eliminar una actividad.
      mostrarToast("Actividad «" + paraEliminar.nombre + "» eliminada");
    } catch (error: unknown) {
      // TODO: confirmar el texto de error al eliminar una actividad.
      setErrorEliminacion(
        error instanceof Error
          ? error.message
          : "No se pudo eliminar la actividad.",
      );
    } finally {
      setEliminando(false);
    }
  }

  return (
    <>
      {habilitada && !iniciado && !errorInicio && (
        <div className="factores-page__cargando" role="status">
          {TESTING_USE_MOCK ||
          estimacion.estadosEtapas.requerimientos === "completada" ? (
            <>
              <Icon name="loader" className="spin" size={20} />
              Cargando Testing…
            </>
          ) : (
            "Completa y confirma Requerimientos antes de continuar."
          )}
        </div>
      )}
      {errorInicio && (
        <div
          className="factores-page__error notice notice--danger"
          role="alert"
        >
          <Icon name="alert" size={16} />
          <span>{errorInicio}</span>
          <Button
            onClick={() => {
              if (TESTING_USE_MOCK) setErrorInicio("");
              else void guardarTesting({ accion: "inicializar" });
            }}
          >
            Reintentar
          </Button>
        </div>
      )}
      {iniciado && (
        <section
          className="factores-bloque testing-bloque"
          aria-labelledby="testing-titulo"
        >
          <header className="factores-bloque__header">
            <div>
              <h2 id="testing-titulo">Actividades de Testing</h2>
              <p>
                Todas las horas calculadas se asignan 100% al equipo de Calidad
                / Testing.
              </p>
            </div>
            {actividades.length > 0 && botonAgregar}
          </header>
          {actividades.length > 0 ? (
            <TablaActividadesTesting
              actividades={actividades}
              calculo={calculo}
              onVer={(id) => seleccionar({ modo: "detalle", id })}
              onEditar={(id) => seleccionar({ modo: "editar", id })}
              onEliminar={pedirEliminacion}
            />
          ) : (
            <>
              {/* TODO: confirmar el texto del estado vacío de Testing. */}
              <EmptyState
                title="No hay actividades de Testing."
                action={botonAgregar}
              />
            </>
          )}
        </section>
      )}
      {panel && (
        <PanelTesting
          key={
            panel.modo === "agregar"
              ? "agregar"
              : panel.modo + panel.actividad.id
          }
          panel={panel}
          actividades={actividades}
          base={base}
          calculo={calculo.filas.find((fila) => fila.id === seleccionada?.id)}
          bloquearEliminar={Boolean(
            seleccionada?.referenciaUat1 && hayDependientes,
          )}
          onClose={() => seleccionar(null)}
          onSave={guardarTesting}
          onEdit={() => {
            if (seleccionada)
              seleccionar({ modo: "editar", id: seleccionada.id });
          }}
          onDelete={() => {
            if (seleccionada) pedirEliminacion(seleccionada.id);
          }}
        />
      )}
      {paraEliminar && (
        <ConfirmarEliminacion
          titulo={"¿Eliminar «" + paraEliminar.nombre + "»?"}
          ocupado={eliminando}
          error={errorEliminacion}
          onClose={() => setEliminarId(null)}
          onConfirm={() => void confirmarEliminacion()}
        >
          Se eliminará esta actividad de testing (
          {formatearHorasFactor(
            calculo.filas.find((fila) => fila.id === paraEliminar.id)?.horas ??
              null,
          )}
          ) y se recalcularán automáticamente los totales de Testing y el
          esfuerzo acumulado. Esta acción no se puede deshacer.
        </ConfirmarEliminacion>
      )}
    </>
  );
}
