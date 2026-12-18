import Icon from "@/components/Icon/Icon";
import type { ResumenExtraccion } from "@/models/Analisis/ExtraccionResponse";

export default function ResultadoExtraccion({
  resumen,
}: {
  resumen: ResumenExtraccion;
}) {
  return (
    <div className="extraction-result">
      <div className="extraction-result__summary">
        <div>
          <Icon name="sparkles" size={15} />
          <span>
            Campos completados:{" "}
            <strong>
              {resumen.completados} de {resumen.total}
            </strong>
          </span>
          <span className="extraction-result__percentage">
            {resumen.porcentaje}%
          </span>
        </div>
        <progress
          max={100}
          value={resumen.porcentaje}
          aria-label="Porcentaje de campos completados"
        />
      </div>
      <div className="extraction-result__metric">
        <Icon name="checklist" size={15} />
        <span>
          Necesidades detectadas:{" "}
          <strong>{resumen.necesidadesDetectadas}</strong>
        </span>
      </div>
      {resumen.necesidadesIncompletas.length > 0 && (
        <div className="extraction-result__notice extraction-result__notice--warning">
          <div>
            <Icon name="alert" size={15} />
            <strong>
              Necesidades incompletas: {resumen.necesidadesIncompletas.length}
            </strong>
          </div>
          <ul>
            {resumen.necesidadesIncompletas.map((value, index) => (
              <li key={index}>{value}</li>
            ))}
          </ul>
        </div>
      )}
      <div className="extraction-result__preserved">
        <Icon name="shield" size={15} />
        <span>
          Campos respetados: <strong>{resumen.respetados}</strong> que ya tenías
          llenos
        </span>
      </div>
      {resumen.obligatoriosPendientes.length > 0 && (
        <div className="extraction-result__notice extraction-result__notice--danger">
          <div>
            <Icon name="info" size={15} />
            <strong>
              Obligatorios pendientes: {resumen.obligatoriosPendientes.length}
            </strong>
          </div>
          <ul>
            {resumen.obligatoriosPendientes.map((value, index) => (
              <li key={index}>{value}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
