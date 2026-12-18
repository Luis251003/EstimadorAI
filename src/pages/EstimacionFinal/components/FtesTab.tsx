import { getStepNumber } from "@/config/steps";
import type { ResultadoFinal } from "@/models/EstimacionFinal/EstimacionFinal";
import FteTable from "./FteTable";

export default function FtesTab({ resultado }: { resultado: ResultadoFinal }) {
  return (
    <section className="fases-costos-card">
      <header className="fases-costos-card__encabezado">
        <div>
          <h2 id="ef-ftes">
            Matriz de FTEs por Perfil ({resultado.jornada} h/día)
          </h2>
          <p>
            Cantidad de recursos equivalentes a tiempo completo requeridos según
            las horas de Etapa {getStepNumber("fases-costos")} y los días
            planeados.
          </p>
        </div>
      </header>
      <FteTable resultado={resultado} />
    </section>
  );
}
