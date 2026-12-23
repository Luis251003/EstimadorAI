import {
  formatearHorasFactor,
  formatearPorcentajeFactor,
} from "@/pages/Factores/Factores/utils/formatosFactores";
import type { TotalFactores } from "@/utils/calculoFactores";

interface TotalesFactoresProps {
  titulo: string;
  totales: TotalFactores;
}

export default function TotalesFactores({
  titulo,
  totales,
}: TotalesFactoresProps) {
  return (
    <tr>
      <th scope="row">{titulo}</th>
      <td className="factores-tabla__numero">
        {formatearPorcentajeFactor(totales.porcentajeBase)}
      </td>
      <td className="factores-tabla__numero">
        {formatearHorasFactor(totales.valorHoras)}
      </td>
      <td className="factores-tabla__total-equipo" colSpan={2}>
        {formatearHorasFactor(totales.horasDesarrollo)} Des
      </td>
      <td className="factores-tabla__total-equipo" colSpan={2}>
        {formatearHorasFactor(totales.horasCalidad)} Cal
      </td>
      <td />
    </tr>
  );
}
