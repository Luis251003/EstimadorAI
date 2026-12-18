import Icon from "@/components/Icon/Icon";
import { CANTIDAD_PERSONAS_OPCIONES } from "@/config/gestion";
import type { VistaDiasGestion } from "@/hooks/useDiasGestion";
import CampoNumero from "./CampoNumero";

export default function CapacidadCard({ vista }: { vista: VistaDiasGestion }) {
  const { datos, errores, cambiarCapacidad, cambiarJornada, restablecer } =
    vista;
  return (
    <section className="fases-costos-card">
      <header className="fases-costos-card__encabezado">
        <h2>Capacidad efectiva</h2>
        <button type="button" className="dg-enlace" onClick={restablecer}>
          <Icon name="refresh" size={14} />
          Valores por Default
        </button>
      </header>
      <div className="dg-capacidad">
        <ul>
          {CANTIDAD_PERSONAS_OPCIONES.map((n) => {
            const texto = n === 1 ? "1 persona" : `${n} personas`;
            return (
              <li key={n}>
                <span>{texto}</span>
                <CampoNumero
                  nombre={`Capacidad para ${texto}`}
                  tipo="capacidad"
                  valor={datos.capacidades[n]}
                  error={errores.capacidades[n]}
                  onChange={(valor) => cambiarCapacidad(n, valor)}
                />
              </li>
            );
          })}
        </ul>
        <p>Cada persona adicional aporta menos por coordinación</p>
        <div className="dg-jornada">
          <span>Horas por jornada</span>
          <CampoNumero
            nombre="Horas por jornada"
            tipo="jornada"
            valor={datos.horasPorJornada}
            error={errores.horasPorJornada}
            onChange={cambiarJornada}
          />
        </div>
      </div>
    </section>
  );
}
