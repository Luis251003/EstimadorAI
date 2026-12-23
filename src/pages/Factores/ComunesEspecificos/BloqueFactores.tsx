import Button from "@/components/Button/Button";
import EmptyState from "@/components/EmptyState/EmptyState";
import type { Factor, GrupoFactor } from "@/models/Factores/Factor";
import FilaFactor from "@/pages/Factores/ComunesEspecificos/FilaFactor";
import TotalesFactores from "@/pages/Factores/ComunesEspecificos/TotalesFactores";
import type { TotalFactores } from "@/utils/calculoFactores";

interface BloqueFactoresProps {
  grupo: GrupoFactor;
  factores: Factor[];
  base: number;
  totales: TotalFactores;
  onAgregar: (grupo: GrupoFactor) => void;
  onVer: (id: string) => void;
  onEditar: (id: string) => void;
  onEliminar: (id: string) => void;
}

export default function BloqueFactores({
  grupo,
  factores,
  base,
  totales,
  onAgregar,
  onVer,
  onEditar,
  onEliminar,
}: BloqueFactoresProps) {
  const esComun = grupo === "comunes";
  const titulo = esComun ? "Factores Comunes" : "Factores Específicos";
  const botonAgregar = (
    <Button
      variant={esComun ? "primary" : "secondary"}
      icon="plus"
      className={esComun ? undefined : "factores-bloque__agregar-especifico"}
      onClick={() => onAgregar(grupo)}
    >
      {esComun ? "Agregar factor" : "Agregar específico"}
    </Button>
  );

  return (
    <section
      className="factores-bloque"
      aria-labelledby={"factores-bloque-" + grupo}
    >
      <header className="factores-bloque__header">
        <h2 id={"factores-bloque-" + grupo}>{titulo}</h2>
        {botonAgregar}
      </header>
      {factores.length === 0 ? (
        <>
          {/* TODO: confirmar el texto del bloque vacío, no definido en las capturas. */}
          <EmptyState
            title={
              esComun
                ? "Aún no hay factores comunes"
                : "Aún no hay factores específicos"
            }
          />
        </>
      ) : (
        <div className="factores-tabla-scroll">
          <table className="factores-tabla" aria-label={titulo}>
            <colgroup>
              <col className="factores-tabla__col-nombre" />
              <col className="factores-tabla__col-base" />
              <col className="factores-tabla__col-valor" />
              <col className="factores-tabla__col-porcentaje" />
              <col className="factores-tabla__col-horas" />
              <col className="factores-tabla__col-porcentaje" />
              <col className="factores-tabla__col-horas" />
              <col className="factores-tabla__col-acciones" />
            </colgroup>
            <thead>
              <tr>
                <th scope="col" rowSpan={2}>
                  Factor
                </th>
                <th scope="col" rowSpan={2} className="factores-tabla__numero">
                  % Sobre Base
                </th>
                <th scope="col" rowSpan={2} className="factores-tabla__numero">
                  Valor (Horas)
                </th>
                <th
                  scope="colgroup"
                  colSpan={2}
                  className="factores-tabla__grupo factores-tabla__grupo--desarrollo"
                >
                  EQUIPO DESARROLLO
                </th>
                <th
                  scope="colgroup"
                  colSpan={2}
                  className="factores-tabla__grupo factores-tabla__grupo--calidad"
                >
                  EQUIPO CALIDAD
                </th>
                <th
                  scope="col"
                  rowSpan={2}
                  className="factores-tabla__acciones-titulo"
                >
                  Acciones
                </th>
              </tr>
              <tr>
                <th
                  scope="col"
                  className="factores-tabla__subgrupo factores-tabla__grupo--desarrollo"
                >
                  %
                </th>
                <th
                  scope="col"
                  className="factores-tabla__subgrupo factores-tabla__grupo--desarrollo"
                >
                  Horas
                </th>
                <th
                  scope="col"
                  className="factores-tabla__subgrupo factores-tabla__grupo--calidad"
                >
                  %
                </th>
                <th
                  scope="col"
                  className="factores-tabla__subgrupo factores-tabla__grupo--calidad"
                >
                  Horas
                </th>
              </tr>
            </thead>
            <tbody>
              {factores.map((factor) => (
                <FilaFactor
                  key={factor.id}
                  factor={factor}
                  base={base}
                  onVer={onVer}
                  onEditar={onEditar}
                  onEliminar={onEliminar}
                />
              ))}
            </tbody>
            <tfoot>
              <TotalesFactores titulo={"Total " + titulo} totales={totales} />
            </tfoot>
          </table>
        </div>
      )}
    </section>
  );
}
