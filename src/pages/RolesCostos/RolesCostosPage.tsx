import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "@/components/Button/Button";
import InsigniaFase from "@/components/Etiqueta/InsigniaFase";
import { useRolesCostos } from "@/hooks/useRolesCostos";
import StageFooter from "@/layouts/StageFooter/StageFooter";
import type { DatosRolPerfil } from "@/models/RolesCostos/RolesCostos";
import EliminarRolModal from "@/pages/RolesCostos/components/EliminarRolModal";
import RolDetalleDrawer from "@/pages/RolesCostos/components/RolDetalleDrawer";
import RolFormDrawer from "@/pages/RolesCostos/components/RolFormDrawer";
import RolesKpis from "@/pages/RolesCostos/components/RolesKpis";
import RolesTable, {
  type AccionRol,
} from "@/pages/RolesCostos/components/RolesTable";
import "@/pages/RolesCostos/RolesCostosPage.css";

type PanelRol =
  | { modo: "agregar" }
  | { modo: "detalle" | "editar"; id: string };

export default function RolesCostosPage() {
  const navigate = useNavigate();
  const {
    grupos,
    totales,
    guardando,
    motivoBloqueo,
    guardarRolesCostos,
    completarRolesCostos,
    errorInicio,
    reintentar,
  } = useRolesCostos();
  const [panel, setPanel] = useState<PanelRol | null>(null);
  const [idEliminar, setIdEliminar] = useState<string | null>(null);
  const [errorContinuar, setErrorContinuar] = useState("");
  const titulo = useRef<HTMLHeadingElement>(null);
  const contenedorAgregar = useRef<HTMLDivElement>(null);
  const activa = useRef(false);
  const filas = grupos.flatMap((grupo) => grupo.roles);
  const seleccion =
    panel && panel.modo !== "agregar"
      ? filas.find((fila) => fila.rol.id === panel.id)
      : undefined;
  const seleccionEliminar = filas.find((fila) => fila.rol.id === idEliminar);

  useEffect(() => {
    activa.current = true;
    titulo.current?.focus({ preventScroll: true });
    return () => {
      activa.current = false;
    };
  }, []);

  function abrirAccion(accion: AccionRol, id: string) {
    if (accion === "eliminar") setIdEliminar(id);
    else setPanel({ modo: accion, id });
  }

  async function guardar(datos: DatosRolPerfil) {
    await guardarRolesCostos(
      panel?.modo === "editar"
        ? { accion: "editar", id: panel.id, datos }
        : { accion: "agregar", datos },
    );
  }

  async function eliminar(id: string) {
    await guardarRolesCostos({ accion: "eliminar", id });
    setIdEliminar(null);
    setPanel((actual) =>
      actual && actual.modo !== "agregar" && actual.id === id ? null : actual,
    );
    requestAnimationFrame(() =>
      contenedorAgregar.current?.querySelector("button")?.focus(),
    );
  }

  async function continuar() {
    setErrorContinuar("");
    try {
      await completarRolesCostos();
      if (activa.current) navigate("/fases-costos");
    } catch (error) {
      if (activa.current)
        setErrorContinuar(
          error instanceof Error
            ? error.message
            : "No se pudo completar Roles y Tarifa.",
        );
    }
  }

  const cerrarPanel = () => setPanel(null);

  return (
    <section className="roles-costos-page">
      <header className="roles-costos-page__encabezado">
        <div>
          <h1 ref={titulo} tabIndex={-1}>
            Roles y Tarifa
          </h1>
          <p>
            Distribuye las horas totales entre los perfiles asignados y se
            define su tarifa por hora (PEN).
          </p>
        </div>
        <InsigniaFase stepId="roles-costos" />
      </header>
      <RolesKpis totales={totales} />
      {errorInicio && (
        <div className="notice notice--danger" role="alert">
          <span>{errorInicio}</span>
          <Button onClick={reintentar}>Reintentar</Button>
        </div>
      )}
      <RolesTable
        grupos={grupos}
        totales={totales}
        contenedorAgregarRef={contenedorAgregar}
        idResaltado={idEliminar ?? undefined}
        onAgregar={() => setPanel({ modo: "agregar" })}
        onAccion={abrirAccion}
      />
      <StageFooter
        pathname="/roles-costos"
        etiquetaAnterior="Volver a Resumen"
        etiquetaContinuar="Continuar a Fases y costos"
        motivoContinuar={motivoBloqueo}
        processing={guardando}
        error={errorContinuar}
        onContinue={() => void continuar()}
      />
      {panel?.modo === "detalle" && seleccion && (
        <RolDetalleDrawer
          fila={seleccion}
          horasDisciplina={
            grupos.find(
              (grupo) => grupo.disciplina === seleccion.rol.disciplina,
            )?.horasDisciplina ?? null
          }
          onClose={cerrarPanel}
          onEdit={() => abrirAccion("editar", seleccion.rol.id)}
          onDelete={() => abrirAccion("eliminar", seleccion.rol.id)}
        />
      )}
      {(panel?.modo === "agregar" ||
        (panel?.modo === "editar" && seleccion)) && (
        <RolFormDrawer
          key={seleccion?.rol.id ?? "agregar"}
          grupos={grupos}
          {...(seleccion ? { rol: seleccion.rol } : {})}
          onClose={cerrarPanel}
          onSave={guardar}
        />
      )}
      {seleccionEliminar && (
        <EliminarRolModal
          fila={seleccionEliminar}
          esUnico={
            grupos.find(
              (grupo) => grupo.disciplina === seleccionEliminar.rol.disciplina,
            )?.roles.length === 1
          }
          pendiente={
            (grupos.find(
              (grupo) => grupo.disciplina === seleccionEliminar.rol.disciplina,
            )?.horasDisciplina ?? null) === null ||
            (grupos.find(
              (grupo) => grupo.disciplina === seleccionEliminar.rol.disciplina,
            )?.horasDisciplina ?? 0) <= 0
          }
          onClose={() => setIdEliminar(null)}
          onConfirm={() => eliminar(seleccionEliminar.rol.id)}
        />
      )}
    </section>
  );
}
