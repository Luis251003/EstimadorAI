import Etiqueta from "@/components/Etiqueta/Etiqueta";
import TablaHoras from "@/components/TablaHoras/TablaHoras";
import type { VistaDiasGestion } from "@/hooks/useDiasGestion";
import { formatearDecimal, formatearEntero } from "@/utils/formatosEstimacion";
import CampoNumero from "./CampoNumero";

export default function DiasTable({ vista }: { vista: VistaDiasGestion }) {
  const { filasRoles, resumenFases, totalDias } = vista.resultado;
  return (
    <section className="fases-costos-card">
      <header className="fases-costos-card__encabezado">
        <h2 id="dg-dias">Días por rol y fase</h2>
      </header>
      <TablaHoras tituloId="dg-dias" className="dg-dias">
        <thead>
          <tr>
            <th scope="col">Rol</th>
            {resumenFases.map((fase) => (
              <th scope="col" key={fase.faseId}>
                {fase.nombre}
              </th>
            ))}
            <th scope="col">Total</th>
          </tr>
        </thead>
        <tbody>
          {filasRoles.map(({ rol, celdas }) => (
            <tr key={rol.id}>
              <th scope="row">{rol.nombre}</th>
              {resumenFases.map(({ faseId }) => {
                const celda = celdas[faseId];
                return (
                  <td
                    key={faseId}
                    className={celda.esMayorEsfuerzo ? "dg-mayor" : ""}
                  >
                    {formatearDecimal(celda.dias)}
                    {celda.esMayorEsfuerzo && (
                      <Etiqueta variante="mayor-esfuerzo" />
                    )}
                  </td>
                );
              })}
              <td>—</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">Días de la fase</th>
            {resumenFases.map((fase) => (
              <td key={fase.faseId}>
                {fase.esJuicioExpertos ? (
                  <>
                    <CampoNumero
                      nombre="Juicio de expertos"
                      tipo="dias"
                      valor={vista.datos.juicioExpertosPlanificacion}
                      onChange={vista.cambiarPlanificacion}
                      error={vista.errores.juicioExpertosPlanificacion}
                    />
                    <Etiqueta variante="experto" />
                  </>
                ) : (
                  <>
                    {formatearEntero(fase.dias)}
                    <Etiqueta variante="calculado" />
                  </>
                )}
              </td>
            ))}
            <td>{formatearEntero(totalDias)}</td>
          </tr>
        </tfoot>
      </TablaHoras>
    </section>
  );
}
