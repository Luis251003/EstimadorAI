import { useEffect, useId, useRef, useState } from "react";
import Button from "@/components/Button/Button";
import Icon from "@/components/Icon/Icon";
import ConfirmarEliminacion from "@/components/Modal/ConfirmarEliminacion";
import { useEstimacion } from "@/hooks/useEstimacion";
import PanelRiesgo from "@/pages/Factores/Riesgos/PanelRiesgo";
import TablaRiesgos, {
  type AccionRiesgo,
} from "@/pages/Factores/Riesgos/TablaRiesgos";
import { describirHorasRiesgo } from "@/utils/calculoRiesgos";
import "@/pages/Factores/Riesgos/RiesgosFactores.css";

type Panel = { modo: "agregar" } | { modo: "detalle" | "editar"; id: string };

export default function RiesgosFactores({
  habilitada,
}: {
  habilitada: boolean;
}) {
  const { estimacion, calculoFactores, guardando, guardarRiesgos } =
    useEstimacion();
  const tituloId = useId();
  const cabecera = useRef<HTMLDivElement>(null);
  const bloqueoEliminar = useRef(false);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [idParaEliminar, setIdParaEliminar] = useState<string | null>(null);
  const [errorInicial, setErrorInicial] = useState("");
  const [errorEliminar, setErrorEliminar] = useState("");
  const [eliminando, setEliminando] = useState(false);
  const {
    riesgos,
    riesgosInicializados,
    estaticosInicializados,
    soporteItoInicializado,
    testingInicializado,
  } = estimacion;
  const iniciado =
    riesgosInicializados &&
    estaticosInicializados &&
    soporteItoInicializado &&
    testingInicializado;
  const totales = calculoFactores.riesgos;
  const riesgoPanel =
    panel && panel.modo !== "agregar"
      ? riesgos.find((riesgo) => riesgo.id === panel.id)
      : undefined;
  const riesgoEliminar = riesgos.find((riesgo) => riesgo.id === idParaEliminar);

  useEffect(() => {
    if (!habilitada || guardando || errorInicial || iniciado) return;
    void guardarRiesgos({ accion: "inicializar" }).catch((error) => {
      setErrorInicial(
        error instanceof Error
          ? error.message
          : "No se pudieron cargar los riesgos.",
      );
    });
  }, [habilitada, guardando, errorInicial, iniciado, guardarRiesgos]);

  function abrirAccion(accion: AccionRiesgo, id: string) {
    if (accion === "eliminar") {
      setErrorEliminar("");
      setIdParaEliminar(id);
    } else {
      setPanel({ modo: accion, id });
    }
  }

  async function eliminar() {
    if (!riesgoEliminar || bloqueoEliminar.current) return;
    bloqueoEliminar.current = true;
    setEliminando(true);
    setErrorEliminar("");
    try {
      await guardarRiesgos({ accion: "eliminar", id: riesgoEliminar.id });
      setPanel((actual) =>
        actual && actual.modo !== "agregar" && actual.id === riesgoEliminar.id
          ? null
          : actual,
      );
      setIdParaEliminar(null);
      requestAnimationFrame(() =>
        cabecera.current?.querySelector("button")?.focus(),
      );
    } catch (error) {
      setErrorEliminar(
        error instanceof Error
          ? error.message
          : "No se pudo eliminar el riesgo.",
      );
    } finally {
      bloqueoEliminar.current = false;
      setEliminando(false);
    }
  }

  return (
    <>
      {habilitada && !iniciado && !errorInicial && (
        <div className="factores-page__cargando" role="status">
          <Icon name="loader" className="spin" size={20} />
          Cargando Riesgos…
        </div>
      )}
      {errorInicial && (
        <div
          className="factores-page__error notice notice--danger"
          role="alert"
        >
          <Icon name="alert" size={16} />
          <span>{errorInicial}</span>
          <Button onClick={() => setErrorInicial("")}>Reintentar</Button>
        </div>
      )}
      {iniciado && (
        <section className="factores-bloque" aria-labelledby={tituloId}>
          <div
            ref={cabecera}
            className="factores-bloque__header riesgos-cabecera"
          >
            <div>
              <h2 id={tituloId}>Factores de Riesgos</h2>
              <p>
                Las horas ingresadas por disciplina se suman automáticamente al
                esfuerzo total del riesgo.
              </p>
            </div>
            <Button
              variant="primary"
              onClick={() => setPanel({ modo: "agregar" })}
            >
              <Icon name="plus" size={14} />
              Agregar riesgo
            </Button>
          </div>
          <TablaRiesgos
            riesgos={riesgos}
            totales={totales}
            idParaEliminar={idParaEliminar}
            tituloId={tituloId}
            onAccion={abrirAccion}
          />
        </section>
      )}
      {panel && (panel.modo === "agregar" || riesgoPanel) && (
        <PanelRiesgo
          key={panel.modo + (riesgoPanel?.id ?? "")}
          modo={panel.modo}
          riesgo={riesgoPanel}
          onClose={() => setPanel(null)}
          onSave={guardarRiesgos}
          onEdit={(id) => abrirAccion("editar", id)}
          onDelete={(id) => abrirAccion("eliminar", id)}
        />
      )}
      {riesgoEliminar && (
        <ConfirmarEliminacion
          titulo={"¿Eliminar riesgo «" + riesgoEliminar.nombre + "»?"}
          ocupado={eliminando}
          error={errorEliminar}
          onClose={() => setIdParaEliminar(null)}
          onConfirm={() => void eliminar()}
        >
          Se eliminará este factor de riesgo (
          {describirHorasRiesgo(riesgoEliminar.horas)}) y se recalcularán
          automáticamente los totales de Riesgos y el esfuerzo acumulado. Esta
          acción no se puede deshacer.
        </ConfirmarEliminacion>
      )}
    </>
  );
}
