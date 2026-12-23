import Button from "@/components/Button/Button";
import { ETAPAS_ITO } from "@/config/soporteIto";
import type { ItoProfile } from "@/models/Factores/SoporteITO/SoporteIto";
import {
  nombrePerfilIto,
  type calcularSoporteIto,
} from "@/utils/calculoSoporteIto";
import { formatearDecimal, formatearHoras } from "@/utils/formatosEstimacion";
import {
  AccionesFila,
  NombreFactor,
  type AccionesDirectas,
} from "../Factores/components/AccionesDirectas";

function CeldasEtapas({ horas }: { horas: ItoProfile["horas"] }) {
  return (
    <>
      {ETAPAS_ITO.map(({ id }) => (
        <td
          key={id}
          className={`factores-tabla__numero${horas[id] ? "" : " ito-cero"}`}
        >
          {formatearDecimal(horas[id])}
        </td>
      ))}
    </>
  );
}

export default function TablaIto({
  calculo,
  agregar,
  ...acciones
}: AccionesDirectas & {
  calculo: ReturnType<typeof calcularSoporteIto>;
  agregar: () => void;
}) {
  return (
    <section
      className="factores-bloque bloque-directos"
      aria-labelledby="titulo-ito"
    >
      <header className="factores-bloque__header">
        <div>
          <h2 id="titulo-ito">Soporte ITO</h2>
          <p>
            Distribución de horas de infraestructura y operaciones a través de
            las {ETAPAS_ITO.length} etapas del proyecto.
          </p>
        </div>
        <div className="estaticos-bloque__acciones">
          <Button icon="plus" variant="primary" onClick={agregar}>
            Agregar soporte ITO
          </Button>
        </div>
      </header>
      <div className="factores-tabla-scroll">
        <table
          className="factores-tabla estaticos-tabla tabla-por-etapas"
          aria-labelledby="titulo-ito"
        >
          <colgroup>
            <col />
            <col />
            {ETAPAS_ITO.map(({ id }) => (
              <col key={id} />
            ))}
            <col />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">Perfil ITO</th>
              <th scope="col" className="factores-tabla__numero">
                Total Horas
              </th>
              {ETAPAS_ITO.map(({ id, nombre, columna }) => (
                <th
                  key={id}
                  scope="col"
                  className="factores-tabla__numero"
                  title={nombre}
                >
                  {columna}
                </th>
              ))}
              <th scope="col" className="factores-tabla__acciones-titulo">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody>
            {calculo.filas.map(({ perfil, total }) => (
              <tr
                key={perfil.id}
                className={
                  acciones.eliminarId === perfil.id
                    ? "fila-eliminando"
                    : undefined
                }
              >
                <NombreFactor
                  factor={{
                    nombre: nombrePerfilIto(perfil.especialidad),
                    origen: perfil.esIA ? "IA" : "Manual",
                  }}
                />
                <td
                  className={`factores-tabla__numero estaticos-tabla__horas-fila${total ? "" : " ito-cero"}`}
                >
                  {formatearHoras(total)}
                </td>
                <CeldasEtapas horas={perfil.horas} />
                <AccionesFila
                  factor={{ id: perfil.id, nombre: perfil.especialidad }}
                  {...acciones}
                />
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Total Soporte ITO</th>
              <td className="factores-tabla__numero estaticos-tabla__total">
                {formatearHoras(calculo.total)}
              </td>
              <CeldasEtapas horas={calculo.etapas} />
              <td />
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}
