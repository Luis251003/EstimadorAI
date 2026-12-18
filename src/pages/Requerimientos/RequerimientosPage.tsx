import { useEffect, useRef } from "react";
import Button from "@/components/Button/Button";
import EmptyState from "@/components/EmptyState/EmptyState";
import ConfirmarEliminacion from "@/components/Modal/ConfirmarEliminacion";
import BarraRequerimientos from "@/pages/Requerimientos/components/BarraRequerimientos";
import PanelRequerimiento from "@/pages/Requerimientos/components/PanelRequerimiento";
import ResumenRequerimientos from "@/pages/Requerimientos/components/ResumenRequerimientos";
import TablaRequerimientos from "@/pages/Requerimientos/components/TablaRequerimientos";
import { useRequerimientos } from "@/pages/Requerimientos/hooks/useRequerimientos";
import "@/pages/Requerimientos/RequerimientosPage.css";
import { getPhaseBadge } from "@/config/steps";

export default function RequerimientosPage() {
  const titulo = useRef<HTMLHeadingElement>(null);
  const { tabla, edicion } = useRequerimientos();
  useEffect(() => {
    titulo.current?.focus({ preventScroll: true });
  }, []);
  return (
    <section className="requerimientos-page">
      <header className="requerimientos-page__header">
        <div>
          <h1 ref={titulo} tabIndex={-1}>
            Requerimientos
          </h1>
          <p>
            Revisa y ajusta los requerimientos funcionales generados por el
            agente.
          </p>
        </div>
        <span className="requerimientos-page__fase">
          {getPhaseBadge("requerimientos")}
        </span>
      </header>
      <ResumenRequerimientos totales={tabla.totales} />
      <BarraRequerimientos
        filtros={tabla.filtros}
        onChange={tabla.setFiltros}
        onAgregar={edicion.agregar}
      />
      {tabla.requerimientos.length === 0 ? (
        <EmptyState
          title="Aún no hay requerimientos"
          action={
            <Button variant="primary" icon="plus" onClick={edicion.agregar}>
              Agregar requerimiento
            </Button>
          }
        />
      ) : (
        <TablaRequerimientos
          requerimientos={tabla.visibles}
          totales={tabla.totales}
          onVer={edicion.ver}
          onEditar={edicion.editar}
          onEliminar={edicion.pedirEliminacion}
          sinResultados={
            <EmptyState
              title="No se encontraron requerimientos"
              action={
                <Button onClick={tabla.limpiarFiltros}>Limpiar filtros</Button>
              }
            />
          }
        />
      )}
      {edicion.panel && (
        <PanelRequerimiento
          key={edicion.panelKey}
          panel={edicion.panel}
          codigoNuevo={edicion.codigoNuevo}
          requerimientos={tabla.requerimientos}
          onClose={edicion.cerrar}
          onEdit={edicion.editarSeleccionado}
          onDelete={edicion.eliminarSeleccionado}
          onSave={edicion.guardar}
        />
      )}
      {edicion.requerimientoEliminar && (
        <ConfirmarEliminacion
          titulo={"¿Eliminar " + edicion.requerimientoEliminar.codigo + "?"}
          ocupado={edicion.eliminando}
          error={edicion.errorEliminacion}
          onClose={edicion.cancelarEliminacion}
          onConfirm={() => void edicion.confirmarEliminacion()}
        >
          Se eliminará «{edicion.requerimientoEliminar.nombre}» y se
          recalcularán los totales. Esta acción no se puede deshacer.
        </ConfirmarEliminacion>
      )}
    </section>
  );
}