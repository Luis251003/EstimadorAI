import TablaHoras from "@/components/TablaHoras/TablaHoras";
import type { VistaDiasGestion } from "@/hooks/useDiasGestion";
import { formatearEntero, formatearHoras } from "@/utils/formatosEstimacion";
import CampoNumero from "./CampoNumero";

export default function GestionTable({ vista }: { vista: VistaDiasGestion }) {
  const { filasGestion, totalDias, totalHorasGestion } = vista.resultado;
  return (
    <section className="fases-costos-card">
      <header className="fases-costos-card__encabezado">
        <h2 id="dg-gestion">Horas de gestión</h2>
      </header>
      <TablaHoras tituloId="dg-gestion" className="dg-gestion">
        <thead>
          <tr>
            <th scope="col">Fase</th>
            <th scope="col">Días</th>
            <th scope="col">% de asignación del jefe de proyecto</th>
            <th scope="col">Horas de gestión</th>
          </tr>
        </thead>
        <tbody>
          {filasGestion.map((fase) => (
            <tr key={fase.faseId}>
              <th scope="row">{fase.nombre}</th>
              <td>{formatearEntero(fase.dias)}</td>
              <td>
                <CampoNumero
                  nombre={`% de asignación en ${fase.nombre}`}
                  tipo="porcentaje"
                  valor={fase.porcentajeAsignacion}
                  error={vista.errores.asignacionesPorFase[fase.faseId]}
                  onChange={(valor) =>
                    vista.cambiarAsignacion(fase.faseId, valor)
                  }
                />
              </td>
              <td>
                <strong>{formatearHoras(fase.horasGestion)}</strong>
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">Totales</th>
            <td>{formatearEntero(totalDias)} días</td>
            <td />
            <td>{formatearHoras(totalHorasGestion)}</td>
          </tr>
        </tfoot>
      </TablaHoras>
      <p className="dg-nota">
        Horas de gestión = días de la fase × horas por jornada × % de asignación
      </p>
    </section>
  );
}
