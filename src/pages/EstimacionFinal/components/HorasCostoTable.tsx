import TablaHoras from "@/components/TablaHoras/TablaHoras";
import type {
  ImporteFinal,
  ResultadoFinal,
} from "@/models/EstimacionFinal/EstimacionFinal";
import type { VistaFases } from "@/models/FasesCostos/FasesCostos";
import { formatPEN, formatearHoras } from "@/utils/formatosEstimacion";
import Perfil from "./Perfil";

export default function HorasCostoTable({
  resultado,
  vista,
}: {
  resultado: ResultadoFinal;
  vista: VistaFases;
}) {
  const { fases, filas, total, porFase } = resultado;
  const esCosto = vista === "costo";
  const mostrar = (importe: ImporteFinal) =>
    esCosto
      ? formatPEN(importe.centavos / 100)
      : formatearHoras(importe.decimas / 10);
  const estilo = (importe: ImporteFinal) =>
    (esCosto ? importe.centavos : importe.decimas) === 0 ? "ef-cero" : "";

  return (
    <TablaHoras tituloId="ef-distribucion" className={`ef-tabla ef-${vista}`}>
      <thead>
        <tr>
          <th scope="col">Rol / Perfil</th>
          <th scope="col">Total Rol</th>
          {fases.map((fase) => (
            <th key={fase.id} scope="col">
              {fase.columna}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {filas.map(({ rol, celdas, total: totalRol }) => (
          <tr key={rol.id}>
            <Perfil rol={rol} />
            <td className={estilo(totalRol)}>
              <strong>{mostrar(totalRol)}</strong>
            </td>
            {fases.map(({ id }) => (
              <td key={id} className={estilo(celdas[id])}>
                {mostrar(celdas[id])}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr>
          <th scope="row">
            {esCosto ? "Total Costo por Fase" : "Total Horas por Fase"}
          </th>
          <td>{mostrar(total)}</td>
          {fases.map(({ id }) => (
            <td key={id}>{mostrar(porFase[id])}</td>
          ))}
        </tr>
      </tfoot>
    </TablaHoras>
  );
}
