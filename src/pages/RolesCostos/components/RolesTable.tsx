import { useId, type Ref } from "react";
import Button from "@/components/Button/Button";
import Etiqueta from "@/components/Etiqueta/Etiqueta";
import Icon from "@/components/Icon/Icon";
import TablaHoras from "@/components/TablaHoras/TablaHoras";
import { ETIQUETA_DISCIPLINA } from "@/config/rolesCostos";
import type {
  DisciplinaGroup,
  RolesTotals,
} from "@/models/RolesCostos/RolesCostos";
import {
  formatPEN,
  formatearHoras,
  formatearPorcentajeRol,
} from "@/utils/formatosEstimacion";
import { tieneHorasDisciplina } from "@/utils/calculoRolesCostos";

const ACCIONES = [
  { id: "detalle", icono: "eye", etiqueta: "Ver detalle de" },
  { id: "editar", icono: "edit", etiqueta: "Editar" },
  { id: "eliminar", icono: "trash", etiqueta: "Eliminar" },
] as const;

export type AccionRol = (typeof ACCIONES)[number]["id"];

interface Props {
  grupos: readonly DisciplinaGroup[];
  totales: RolesTotals;
  onAgregar: () => void;
  onAccion: (accion: AccionRol, id: string) => void;
  contenedorAgregarRef: Ref<HTMLDivElement>;
  idResaltado?: string | undefined;
}

const numero = "tabla-horas__numero";

export default function RolesTable({
  grupos,
  totales,
  onAgregar,
  onAccion,
  contenedorAgregarRef,
  idResaltado,
}: Props) {
  const tituloId = useId();

  return (
    <section className="roles-costos-tarjeta" aria-labelledby={tituloId}>
      <div className="roles-costos-tarjeta__encabezado">
        <div>
          <h2 id={tituloId}>Distribución por Disciplina y Rol</h2>
          <p>
            Cada disciplina debe sumar 100% entre sus roles asignados. El costo
            se calcula multiplicando las horas asignadas por la tarifa horaria
            (PEN).
          </p>
        </div>
        <div ref={contenedorAgregarRef}>
          <Button icon="plus" variant="primary" onClick={onAgregar}>
            Agregar rol
          </Button>
        </div>
      </div>

      <TablaHoras tituloId={tituloId} className="roles-costos-tabla">
        <colgroup>
          <col className="roles-costos-tabla__disciplina-col" />
          <col className="roles-costos-tabla__nombre-col" />
          <col />
          <col />
          <col />
          <col className="roles-costos-tabla__acciones-col" />
        </colgroup>
        <thead>
          <tr>
            <th scope="col">Disciplina y Horas</th>
            <th scope="col">Rol / Perfil</th>
            <th scope="col" className={numero}>
              Tarifa / Hora
            </th>
            <th scope="col" className={numero}>
              % Distribución
            </th>
            <th scope="col" className={numero}>
              Horas Asignadas
            </th>
            <th scope="col" className="roles-costos-tabla__acciones-titulo">
              Acciones
            </th>
          </tr>
        </thead>
        {grupos.map(
          ({
            disciplina,
            horasDisciplina,
            sumaPorcentaje,
            esValida,
            roles,
          }) => {
            const pendiente = !tieneHorasDisciplina(horasDisciplina);
            const nombreDisciplina =
              disciplina === "ito"
                ? "Soporte"
                : ETIQUETA_DISCIPLINA[disciplina];
            const encabezadoDisciplina = (
              <th
                scope="rowgroup"
                rowSpan={Math.max(1, roles.length)}
                className="roles-costos-tabla__disciplina"
              >
                <strong>{nombreDisciplina}</strong>
                {pendiente ? (
                  <small className="roles-costos-tabla__pendiente">
                    Pendiente
                  </small>
                ) : (
                  <small
                    className={
                      esValida ? undefined : "roles-costos-tabla__suma-invalida"
                    }
                  >
                    {formatearHoras(horasDisciplina)} ·{" "}
                    {formatearPorcentajeRol(sumaPorcentaje, roles.length > 0)}
                  </small>
                )}
              </th>
            );

            return (
              <tbody key={disciplina}>
                {roles.length === 0 ? (
                  <tr>
                    {encabezadoDisciplina}
                    <td colSpan={5} />
                  </tr>
                ) : (
                  roles.map(({ rol, horasAsignadas }, indice) => {
                    const definida = tieneHorasDisciplina(horasAsignadas);
                    const claseImporte =
                      definida && horasAsignadas === 0
                        ? numero + " roles-costos-tabla__atenuado"
                        : pendiente
                          ? numero + " roles-costos-tabla__pendiente"
                          : numero;
                    return (
                      <tr
                        key={rol.id}
                        className={
                          idResaltado === rol.id
                            ? "roles-costos-tabla__resaltado"
                            : undefined
                        }
                      >
                        {indice === 0 && encabezadoDisciplina}
                        <th scope="row" className="roles-costos-tabla__nombre">
                          <strong>{rol.nombre}</strong>
                          {rol.esIA && <Etiqueta variante="ia" />}
                        </th>
                        <td className={claseImporte}>
                          {formatPEN(rol.tarifaPen)}
                        </td>
                        <td className={numero}>
                          {formatearPorcentajeRol(rol.porcentaje)}
                        </td>
                        <td className={claseImporte}>
                          {pendiente ? (
                            "Pendiente"
                          ) : (
                            <strong>{formatearHoras(horasAsignadas)}</strong>
                          )}
                        </td>
                        <td>
                          <div className="roles-costos-tabla__acciones">
                            {ACCIONES.map(({ id, etiqueta, icono }) => {
                              const nombre = etiqueta + " " + rol.nombre;
                              return (
                                <button
                                  key={id}
                                  type="button"
                                  aria-label={nombre}
                                  title={nombre}
                                  data-accion={id}
                                  onClick={() => onAccion(id, rol.id)}
                                >
                                  <Icon name={icono} size={14} />
                                </button>
                              );
                            })}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            );
          },
        )}
        <tfoot>
          <tr>
            <th scope="row">TOTAL GENERAL</th>
            <td colSpan={3} />
            <td className={numero + " is-primary"}>
              <strong>{formatearHoras(totales.horasAsignadas)}</strong>
            </td>
            <td />
          </tr>
        </tfoot>
      </TablaHoras>
    </section>
  );
}
