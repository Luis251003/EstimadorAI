import { useId, type FormEvent, type ReactNode } from "react";
import Button from "@/components/Button/Button";
import Drawer from "@/components/Drawer/Drawer";
import FormField from "@/components/FormField/FormField";
import Icon from "@/components/Icon/Icon";
import ConfirmarCierrePanel from "@/components/Drawer/ConfirmarCierrePanel";
import { DISCIPLINAS, ETIQUETA_DISCIPLINA_TABLA } from "@/config/rolesCostos";
import { useRolForm } from "@/hooks/useRolForm";
import type {
  DatosRolPerfil,
  DisciplinaGroup,
  RolPerfil,
} from "@/models/RolesCostos/RolesCostos";
import {
  formatearHoras,
  formatearPorcentajeRol,
} from "@/utils/formatosEstimacion";
import RolCalculo from "@/pages/RolesCostos/components/RolCalculo";
import "@/pages/RolesCostos/RolesDrawers.css";

export default function RolFormDrawer({
  grupos,
  rol,
  onClose,
  onSave,
}: {
  grupos: readonly DisciplinaGroup[];
  rol?: RolPerfil | undefined;
  onClose: () => void;
  onSave: (datos: DatosRolPerfil) => Promise<void>;
}) {
  const id = useId();
  const form = useRolForm(grupos, rol, onSave, onClose);
  const {
    campos,
    grupo,
    cambiar,
    errores,
    guardando,
    porcentaje,
    horasAsignadas,
  } = form;
  const editando = Boolean(rol);
  const nombreDisciplina = grupo
    ? ETIQUETA_DISCIPLINA_TABLA[grupo.disciplina]
    : "";
  const etiquetaDisciplina = grupo
    ? `${nombreDisciplina} (${
        grupo.horasDisciplina === null || grupo.horasDisciplina <= 0
          ? "Pendiente"
          : formatearHoras(grupo.horasDisciplina) + " totales"
      })`
    : "";
  const pendiente = Boolean(
    grupo && (!grupo.horasDisciplina || grupo.horasDisciplina <= 0),
  );
  const horasCalculadas = pendiente
    ? "Pendiente"
    : !grupo || porcentaje === null
      ? "0.0 h"
      : formatearHoras(horasAsignadas);
  const detalleSecundario =
    grupo && porcentaje !== null && !pendiente
      ? `(${formatearHoras(grupo.horasDisciplina)} × ${formatearPorcentajeRol(porcentaje)})`
      : undefined;

  function enviar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (form.primerError) {
      const invalido = event.currentTarget.elements.namedItem(form.primerError);
      if (invalido instanceof HTMLElement) invalido.focus();
    }
    void form.guardar();
  }

  function campo(
    nombre: "disciplina" | "nombre" | "tarifaPen" | "porcentaje" | "comentario",
    etiqueta: string,
    requerido: boolean,
    render: (props: {
      id: string;
      name: string;
      required: boolean;
      "aria-describedby": string | undefined;
      "aria-invalid": boolean | undefined;
    }) => ReactNode,
  ) {
    const controlId = id + "-" + nombre;
    const errorId = controlId + "-error";
    const error = nombre === "comentario" ? undefined : errores[nombre];
    return (
      <FormField
        label={etiqueta}
        required={requerido}
        controlId={controlId}
        errorId={errorId}
        error={Boolean(error)}
        errorText={error ?? ""}
      >
        {render({
          id: controlId,
          name: nombre,
          required: requerido,
          "aria-describedby": error ? errorId : undefined,
          "aria-invalid": error ? true : undefined,
        })}
      </FormField>
    );
  }

  return (
    <>
      <Drawer
        title={editando ? "Editar rol y tarifa" : "Agregar rol al equipo"}
        closeLabel="Cerrar"
        onClose={form.solicitarCierre}
        closeDisabled={guardando}
        className="roles-drawer"
        footer={
          <>
            <Button onClick={form.solicitarCierre} disabled={guardando}>
              Cancelar
            </Button>
            <Button
              variant="primary"
              type="submit"
              form={id}
              disabled={guardando || Boolean(form.primerError)}
            >
              {guardando && <Icon name="loader" className="spin" size={14} />}
              {editando ? "Guardar cambios" : "Agregar rol"}
            </Button>
          </>
        }
      >
        <form id={id} onSubmit={enviar} noValidate>
          <fieldset className="roles-drawer__secciones" disabled={guardando}>
            <section>
              <h3>
                {editando ? "Identificación del rol" : "Disciplina y perfil"}
              </h3>
              {campo("disciplina", "Disciplina", !editando, (props) =>
                editando ? (
                  <input {...props} value={etiquetaDisciplina} readOnly />
                ) : (
                  <select
                    {...props}
                    value={campos.disciplina}
                    onBlur={() => form.tocar("disciplina")}
                    onChange={(event) => {
                      const valor = event.currentTarget.value;
                      cambiar(
                        "disciplina",
                        DISCIPLINAS.find(
                          (disciplina) => disciplina.id === valor,
                        )?.id ?? "",
                      );
                      form.tocar("disciplina");
                    }}
                  >
                    <option value="" disabled>
                      Selecciona una disciplina
                    </option>
                    {grupos.map((item) => (
                      <option key={item.disciplina} value={item.disciplina}>
                        {ETIQUETA_DISCIPLINA_TABLA[item.disciplina]} (
                        {item.horasDisciplina === null ||
                        item.horasDisciplina <= 0
                          ? "Pendiente"
                          : formatearHoras(item.horasDisciplina) + " totales"}
                        )
                      </option>
                    ))}
                  </select>
                ),
              )}
              {campo(
                "nombre",
                editando ? "Nombre del rol" : "Perfil / Rol",
                true,
                (props) => (
                  <input
                    {...props}
                    value={campos.nombre}
                    onBlur={() => form.tocar("nombre")}
                    onChange={(event) =>
                      cambiar("nombre", event.currentTarget.value)
                    }
                  />
                ),
              )}
            </section>
            <section>
              <h3>
                {editando
                  ? "Tarifa y participación"
                  : "Tarifa y participación en la disciplina"}
              </h3>
              <div className="roles-drawer__campos">
                {campo("tarifaPen", "Tarifa por hora (PEN)", true, (props) => (
                  <input
                    {...props}
                    inputMode="decimal"
                    value={campos.tarifaPen}
                    onBlur={() => form.tocar("tarifaPen")}
                    onChange={(event) =>
                      cambiar("tarifaPen", event.currentTarget.value)
                    }
                  />
                ))}
                {campo(
                  "porcentaje",
                  editando ? "% Distribución en disciplina" : "% Distribución",
                  true,
                  (props) => (
                    <input
                      {...props}
                      inputMode="decimal"
                      value={campos.porcentaje}
                      onBlur={() => form.tocar("porcentaje")}
                      onChange={(event) =>
                        cambiar("porcentaje", event.currentTarget.value)
                      }
                    />
                  ),
                )}
              </div>
              {editando && grupo && (
                <p
                  className={`notice ${form.distribucionValida ? "roles-drawer__suma-valida" : "roles-drawer__suma-invalida"}`}
                  aria-live="polite"
                >
                  <Icon
                    name={form.distribucionValida ? "check" : "alert-circle"}
                    size={14}
                  />
                  <span>
                    Suma actual de {nombreDisciplina}:{" "}
                    <strong>
                      {formatearPorcentajeRol(form.sumaActual, true)}
                    </strong>
                    {" (" +
                      form.participaciones
                        .map(
                          (item) =>
                            `${item.nombre} ${formatearPorcentajeRol(item.porcentaje)}`,
                        )
                        .join(" + ") +
                      ")."}
                  </span>
                </p>
              )}
              {!editando && (
                <p className="roles-drawer__ayuda">
                  Al agregar este perfil, recuerda ajustar el porcentaje de los
                  demás roles de {nombreDisciplina || "la disciplina"} para que
                  la disciplina sume 100%.
                </p>
              )}
            </section>
            <section className="roles-drawer__notas">
              {campo(
                "comentario",
                editando ? "Notas / Comentarios" : "Comentarios",
                false,
                (props) => (
                  <textarea
                    {...props}
                    rows={3}
                    value={campos.comentario}
                    placeholder={
                      editando
                        ? undefined
                        : "Responsabilidades, entregables o alcance del rol en el proyecto (opcional)..."
                    }
                    onChange={(event) =>
                      cambiar("comentario", event.currentTarget.value)
                    }
                  />
                ),
              )}
            </section>
            <section>
              <h3>Cálculo en vivo</h3>
              <RolCalculo
                filas={[]}
                enVivo
                valorPrincipal={pendiente ? "Pendiente" : horasCalculadas}
                detalleSecundario={detalleSecundario}
              />
            </section>
            {form.errorGuardado && (
              <p className="notice notice--danger" role="alert">
                {form.errorGuardado}
              </p>
            )}
          </fieldset>
        </form>
      </Drawer>
      {form.confirmarSalida && (
        <ConfirmarCierrePanel
          onKeep={form.seguirEditando}
          onDiscard={onClose}
        />
      )}
    </>
  );
}
