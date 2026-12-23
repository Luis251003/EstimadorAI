import { useState } from "react";
import { ETAPAS_ITO } from "@/config/soporteIto";
import { useEstimacion } from "@/hooks/useEstimacion";
import type { ItoProfile } from "@/models/Factores/SoporteITO/SoporteIto";
import { especialidadIto, totalPerfilIto } from "@/utils/calculoSoporteIto";
import { nombreEstaticoValido } from "@/utils/factoresDirectosSchema";
import { formatearHoras } from "@/utils/formatosEstimacion";
import { leerHorasEditadas } from "@/utils/horasDirectas";
import { porFase } from "@/utils/porFase";
import CalculoResumenFactor from "../Factores/components/CalculoResumenFactor";
import {
  ComentarioDirecto,
  HorasDirectas,
  NombreDirecto,
} from "../Factores/components/CamposDirectos";
import { PanelDirecto } from "../Factores/components/PanelDirecto";

export default function FormularioIto({
  perfil,
  onClose,
}: {
  perfil: ItoProfile | undefined;
  onClose: () => void;
}) {
  const { guardarSoporteIto } = useEstimacion();
  const [especialidad, cambiarNombre] = useState(perfil?.especialidad ?? "");
  const [comentario, comentar] = useState(perfil?.comentario ?? "");
  const [inicial] = useState(() =>
    porFase((id) => (perfil?.horas[id] ?? 0).toFixed(1)),
  );
  const [campos, cambiar] = useState(inicial);
  const valores = porFase((id) =>
    leerHorasEditadas(campos[id], perfil?.horas[id]),
  );
  const validas = ETAPAS_ITO.every(({ id }) => valores[id] !== null);
  const horas = porFase((id) => valores[id] ?? 0);
  const nombre = especialidadIto(especialidad);
  const valido = nombreEstaticoValido(nombre);
  const cambios =
    especialidad !== (perfil?.especialidad ?? "") ||
    comentario !== (perfil?.comentario ?? "") ||
    ETAPAS_ITO.some(({ id }) => campos[id] !== inicial[id]);

  function guardar() {
    const datos = { especialidad: nombre, comentario, horas };
    return guardarSoporteIto(
      perfil
        ? { accion: "editar", id: perfil.id, datos }
        : { accion: "agregar", datos },
    );
  }

  return (
    <PanelDirecto
      titulo={perfil ? "Editar factor" : "Agregar factor"}
      accion={perfil ? "Guardar cambios" : "Agregar factor"}
      valido={valido && validas}
      cambios={cambios}
      onSave={guardar}
      onClose={onClose}
    >
      <section className="factor-panel-section">
        <h3>{perfil ? "Identificación del perfil" : "Factor"}</h3>
        <NombreDirecto
          etiqueta={
            perfil ? "Especialidad ITO" : "Nombre del factor / perfil ITO"
          }
          placeholder="Ej. Administrador Middleware"
          valor={especialidad}
          onChange={cambiarNombre}
          invalido={!valido}
        />
      </section>
      <section className="factor-panel-section">
        <h3>Distribución de horas por etapa del proyecto</h3>
        {perfil && (
          <p className="factor-form__ayuda">
            Asigna las horas requeridas en cada etapa según necesidad del
            proyecto:
          </p>
        )}
        <div className="ito-form__etapas">
          {ETAPAS_ITO.map(({ id, nombre: etiqueta }) => (
            <HorasDirectas
              key={id}
              etiqueta={etiqueta}
              valor={campos[id]}
              onChange={(valor) => cambiar({ ...campos, [id]: valor })}
            />
          ))}
        </div>
      </section>
      <ComentarioDirecto
        valor={comentario}
        onChange={comentar}
        placeholder="Detalle de ventanas de despliegue, accesos o soporte de infraestructura (opcional)..."
      />
      <section className="factor-panel-section">
        <h3>Cálculo en vivo</h3>
        <CalculoResumenFactor
          total="Total Horas Soporte ITO"
          horas={formatearHoras(validas ? totalPerfilIto(horas) : null)}
        />
      </section>
    </PanelDirecto>
  );
}
