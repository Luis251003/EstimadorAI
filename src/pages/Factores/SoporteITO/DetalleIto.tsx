import { ETAPAS_ITO } from "@/config/soporteIto";
import type { ItoProfile } from "@/models/Factores/SoporteITO/SoporteIto";
import { totalPerfilIto } from "@/utils/calculoSoporteIto";
import { formatearHoras } from "@/utils/formatosEstimacion";
import CalculoResumenFactor from "../Factores/components/CalculoResumenFactor";
import { DetalleDirecto } from "../Factores/components/PanelDirecto";

export default function DetalleIto({
  perfil,
  ...acciones
}: {
  perfil: ItoProfile;
  onClose: () => void;
  onDelete: () => void;
  onEdit: () => void;
}) {
  return (
    <DetalleDirecto titulo={perfil.especialidad} ia={perfil.esIA} {...acciones}>
      <section className="factor-panel-section">
        <h3>Identificación</h3>
        <dl className="factor-detalle__datos">
          <div>
            <dt>Perfil / Especialidad ITO</dt>
            <dd className="factor-detalle__nombre">{perfil.especialidad}</dd>
          </div>
        </dl>
      </section>
      <section className="factor-panel-section">
        <h3>Desglose por etapas del proyecto</h3>
        <dl className="ito-detalle__etapas">
          {ETAPAS_ITO.map(({ id, nombre }) => (
            <div key={id}>
              <dt>{nombre}</dt>
              <dd>{formatearHoras(perfil.horas[id])}</dd>
            </div>
          ))}
        </dl>
      </section>
      {(perfil.esIA || perfil.comentario.trim()) && (
        <section className="factor-panel-section">
          <h3>
            {perfil.esIA ? "Comentarios generados por IA" : "Comentarios"}
          </h3>
          <div className="factor-detalle__comentario">
            {perfil.comentario || "—"}
          </div>
        </section>
      )}
      <section className="factor-panel-section">
        <h3>Total consolidado</h3>
        <CalculoResumenFactor
          total="Total Horas Soporte ITO"
          horas={formatearHoras(totalPerfilIto(perfil.horas))}
          leyenda={`Total ITO = Suma de horas asignadas en las ${ETAPAS_ITO.length} etapas`}
        />
      </section>
    </DetalleDirecto>
  );
}
