import TablaHoras from "@/components/TablaHoras/TablaHoras";
import type { ResultadoFinal } from "@/models/EstimacionFinal/EstimacionFinal";
import { formatearFtes } from "@/utils/cronogramaFormatos";
import { formatearEntero } from "@/utils/formatosEstimacion";
import Perfil from "./Perfil";

export default function FteTable({ resultado }: { resultado: ResultadoFinal }) {
  const { fases, filas } = resultado;
  return (
    <TablaHoras tituloId="ef-ftes" className="ef-tabla ef-ftes">
      <thead>
        <tr>
          <th scope="col">Rol / Perfil</th>
          {fases.map((fase) => (
            <th key={fase.id} scope="col">
              {fase.columna} ({formatearEntero(fase.dias)}d)
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {filas.map(({ rol, celdas }) => (
          <tr key={rol.id}>
            <Perfil rol={rol} />
            {fases.map(({ id }) => {
              const { fte, maximo } = celdas[id];
              const texto = formatearFtes(fte, false);
              return (
                <td
                  key={id}
                  className={
                    maximo ? "ef-maximo" : texto === "0.00" ? "ef-cero" : ""
                  }
                >
                  {texto}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr>
          <th scope="row">Días de la Fase</th>
          {fases.map((fase) => (
            <td key={fase.id}>
              {formatearEntero(fase.dias)} {fase.dias === 1 ? "día" : "días"}
            </td>
          ))}
        </tr>
      </tfoot>
    </TablaHoras>
  );
}
