import Button from "@/components/Button/Button";
import Drawer from "@/components/Drawer/Drawer";
import Etiqueta from "@/components/Etiqueta/Etiqueta";
import { ETIQUETA_DISCIPLINA_TABLA } from "@/config/rolesCostos";
import type { RolRow } from "@/models/RolesCostos/RolesCostos";
import {
  formatPEN,
  formatearHoras,
  formatearPorcentajeRol,
} from "@/utils/formatosEstimacion";
import RolCalculo from "@/pages/RolesCostos/components/RolCalculo";
import "@/pages/RolesCostos/RolesDrawers.css";

export default function RolDetalleDrawer({
  fila,
  horasDisciplina,
  onClose,
  onEdit,
  onDelete,
}: {
  fila: RolRow;
  horasDisciplina: number | null;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const { rol, horasAsignadas } = fila;
  const disciplina = ETIQUETA_DISCIPLINA_TABLA[rol.disciplina];
  const pendiente =
    horasDisciplina === null ||
    !Number.isFinite(horasDisciplina) ||
    horasDisciplina <= 0;
  const horas = pendiente ? "Pendiente" : formatearHoras(horasDisciplina);
  const tarifa = formatPEN(rol.tarifaPen);
  return (
    <Drawer
      title={
        <>
          <span>{rol.nombre}</span>
          {rol.esIA && <Etiqueta variante="ia" />}
        </>
      }
      description={`Disciplina: ${disciplina} · Tarifa estándar PEN`}
      closeLabel="Cerrar"
      onClose={onClose}
      className="roles-drawer"
      footer={
        <div className="roles-drawer__acciones">
          <Button variant="danger" icon="trash" onClick={onDelete}>
            Eliminar
          </Button>
          <Button variant="primary" onClick={onEdit}>
            Editar
          </Button>
        </div>
      }
    >
      <div className="roles-drawer__secciones">
        <section>
          <h3>Configuración del perfil</h3>
          <dl className="roles-drawer__datos">
            <div>
              <dt>Disciplina asignada</dt>
              <dd>
                {disciplina} ({pendiente ? "Pendiente" : horas + " totales"})
              </dd>
            </div>
            <div>
              <dt>Tarifa por hora</dt>
              <dd>{tarifa} PEN</dd>
            </div>
            <div>
              <dt>Porcentaje de distribución</dt>
              <dd>{formatearPorcentajeRol(rol.porcentaje, true)}</dd>
            </div>
          </dl>
        </section>
        {(rol.esIA || rol.comentario.trim()) && (
          <section>
            <h3>
              {rol.esIA
                ? "Justificación de asignación (IA)"
                : "Notas / Comentarios"}
            </h3>
            <p className="roles-drawer__comentario">{rol.comentario || "—"}</p>
          </section>
        )}
        <section>
          <h3>Cálculo de horas</h3>
          <RolCalculo
            filas={[
              [
                `Horas de ${disciplina}`,
                pendiente
                  ? "Pendiente"
                  : `${horas} × ${formatearPorcentajeRol(rol.porcentaje)}`,
              ],
              [
                "Horas Asignadas al Rol",
                pendiente ? "Pendiente" : formatearHoras(horasAsignadas),
              ],
              ["Tarifa Horaria", tarifa],
            ]}
          />
        </section>
      </div>
    </Drawer>
  );
}
