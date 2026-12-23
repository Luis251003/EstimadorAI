import { useEffect, useRef } from "react";
import Button from "@/components/Button/Button";
import InsigniaFase from "@/components/Etiqueta/InsigniaFase";
import Icon from "@/components/Icon/Icon";
import ConfirmarEliminacion from "@/components/Modal/ConfirmarEliminacion";
import BloqueFactores from "@/pages/Factores/ComunesEspecificos/BloqueFactores";
import Estaticos from "../Estaticos/Estaticos";
import SoporteIto from "../SoporteITO/SoporteIto";
import "./FactoresDirectos.css";
import { useEstimacion } from "@/hooks/useEstimacion";
import PanelFactor from "@/pages/Factores/ComunesEspecificos/PanelFactor";
import PestanasFactores from "@/pages/Factores/Factores/components/PestanasFactores";
import ResumenFactores from "@/pages/Factores/Factores/components/ResumenFactores";
import RiesgosFactores from "@/pages/Factores/Riesgos/RiesgosFactores";
import TestingFactores from "@/pages/Factores/Testing/TestingFactores";
import { useFactores } from "@/pages/Factores/Factores/hooks/useFactores";
import { formatearHorasFactor } from "@/pages/Factores/Factores/utils/formatosFactores";
import { pestanaFactores, type TabId } from "@/config/pestanasFactores";
import "@/components/TablaHoras/TablaHoras.css";
import "./FactoresPage.css";

export default function FactoresPage({
  seccion = "comunes-especificos",
}: {
  seccion?: TabId;
}) {
  const titulo = useRef<HTMLHeadingElement>(null);
  const testing = seccion === "testing";
  const comunes = seccion === "comunes-especificos";
  const { titulo: encabezado, subtitulo } = pestanaFactores(seccion);
  const {
    estimacion,
    revisionSesion,
    calculoFactores,
    inicializarDirectos,
    guardando,
  } = useEstimacion();
  const control = useFactores();
  const directos = seccion === "estaticos" || seccion === "soporte-ito";
  const iniciados =
    estimacion.estaticosInicializados &&
    estimacion.soporteItoInicializado &&
    estimacion.testingInicializado;
  const habilitada = control.listo || control.basePendiente;
  useEffect(() => {
    if (directos && habilitada && !iniciados && !guardando)
      inicializarDirectos();
  }, [directos, habilitada, iniciados, guardando, inicializarDirectos]);
  const clave = estimacion.id + "-" + revisionSesion;
  useEffect(() => {
    if (!document.activeElement?.closest("[role=tablist]"))
      titulo.current?.focus({ preventScroll: true });
  }, [seccion]);
  const panelKey =
    control.panel?.modo === "agregar"
      ? "agregar-" + control.panel.grupo
      : control.panel
        ? control.panel.modo + "-" + control.panel.factor.id
        : "";

  return (
    <section className="factores-page">
      <header className="factores-page__header">
        <div>
          <h1 ref={titulo} tabIndex={-1}>
            {encabezado}
          </h1>
          {subtitulo && <p>{subtitulo}</p>}
        </div>
        <InsigniaFase stepId="factores" className="factores-page__fase" />
      </header>
      <PestanasFactores seccion={seccion} />
      <div
        role="tabpanel"
        id={"factores-panel-" + seccion}
        aria-labelledby={"factores-tab-" + seccion}
      >
        {control.basePendiente && (
          <div className="factores-page__error notice" role="status">
            <Icon name="alert" size={16} />
            <span>
              El esfuerzo base está pendiente. Completa el cálculo en
              Requerimientos para ver los factores.
            </span>
          </div>
        )}
        {control.cargando && (
          <div
            className="factores-page__cargando"
            role="status"
            aria-live="polite"
          >
            <Icon name="loader" className="spin" size={20} />
            {/* TODO: confirmar el texto del estado de carga, no definido en las capturas. */}
            <span>Cargando factores…</span>
          </div>
        )}
        {control.errorInicializacion && (
          <div
            className="factores-page__error notice notice--danger"
            role="alert"
          >
            <Icon name="alert" size={16} />
            <span>{control.errorInicializacion}</span>
            <Button onClick={control.reintentarInicializacion}>
              Reintentar
            </Button>
          </div>
        )}
        {(control.listo || !comunes) && (
          <ResumenFactores
            seccion={seccion}
            {...calculoFactores.indicadores[seccion]}
          />
        )}
        {seccion === "riesgos" && (
          <RiesgosFactores key={clave} habilitada={habilitada} />
        )}
        {testing && (
          <TestingFactores
            key={clave}
            base={control.basePendiente ? null : control.base}
            habilitada={habilitada}
          />
        )}
        {seccion === "estaticos" && iniciados && <Estaticos key={clave} />}
        {seccion === "soporte-ito" && iniciados && <SoporteIto key={clave} />}
        {comunes && control.listo && (
          <>
            <BloqueFactores
              grupo="comunes"
              factores={control.comunes}
              base={control.base}
              totales={control.totales.comunes}
              onAgregar={control.agregar}
              onVer={control.ver}
              onEditar={control.editar}
              onEliminar={control.pedirEliminacion}
            />
            <BloqueFactores
              grupo="especificos"
              factores={control.especificos}
              base={control.base}
              totales={control.totales.especificos}
              onAgregar={control.agregar}
              onVer={control.ver}
              onEditar={control.editar}
              onEliminar={control.pedirEliminacion}
            />
          </>
        )}
      </div>
      {comunes && !control.basePendiente && control.panel && (
        <PanelFactor
          key={panelKey}
          panel={control.panel}
          base={control.base}
          factores={control.factores}
          onClose={control.cerrarPanel}
          onEdit={control.editarSeleccionado}
          onDelete={control.eliminarSeleccionado}
          onSave={control.guardar}
        />
      )}
      {comunes && !control.basePendiente && control.factorEliminar && (
        <ConfirmarEliminacion
          titulo={"¿Eliminar factor «" + control.factorEliminar.nombre + "»?"}
          ocupado={control.eliminando}
          error={control.errorEliminacion}
          onClose={control.cancelarEliminacion}
          onConfirm={() => void control.confirmarEliminacion()}
        >
          Se eliminará este factor (
          {formatearHorasFactor(control.calculoEliminar?.valorHoras ?? null)}) y
          se recalcularán automáticamente los totales de Desarrollo, Calidad y
          el esfuerzo acumulado. Esta acción no se puede deshacer.
        </ConfirmarEliminacion>
      )}
    </section>
  );
}
