import Button from "@/components/Button/Button";
import ConfirmarEliminacion from "@/components/Modal/ConfirmarEliminacion";
import { useEstimacion } from "@/hooks/useEstimacion";
import type { StaticFactor } from "@/models/Factores/Estaticos/Estaticos";
import { formatearHoras } from "@/utils/formatosEstimacion";
import { useAccionesDirectas } from "../Factores/hooks/useAccionesDirectas";
import { DetalleDirecto } from "../Factores/components/PanelDirecto";
import CalculoResumenFactor from "../Factores/components/CalculoResumenFactor";
import TablaEstaticos from "./TablaEstaticos";
import FormularioEstatico from "./FormularioEstatico";

function describirDistribucion(horas: StaticFactor["horas"]) {
  const partes = [];
  if (horas.Desarrollo)
    partes.push(formatearHoras(horas.Desarrollo) + " en Desarrollo");
  if (horas.Calidad) partes.push(formatearHoras(horas.Calidad) + " en Calidad");
  return partes.join(" y ") || formatearHoras(0);
}

export default function Estaticos() {
  const {
    estimacion: { estaticos },
    calculoFactores,
    guardarEstaticos,
  } = useEstimacion();
  const control = useAccionesDirectas(
    estaticos.factores,
    (id) => guardarEstaticos({ accion: "eliminar", id }),
    (factor) => `Factor «${factor.nombre}» eliminado`,
  );
  const { seleccionado: factor, paraEliminar, panel } = control;
  const categoria = (id: string) =>
    estaticos.categorias.find((item) => item.id === id)?.nombre;
  const total = factor && calculoFactores.estaticos.filas.get(factor.id);

  return (
    <>
      <TablaEstaticos
        {...estaticos}
        {...control.acciones}
        calculo={calculoFactores.estaticos}
        agregarFactor={
          <Button icon="plus" variant="primary" onClick={control.agregar}>
            Agregar factor
          </Button>
        }
      />
      {panel && panel.modo !== "detalle" && (
        <FormularioEstatico factor={factor} onClose={control.cerrar} />
      )}
      {panel?.modo === "detalle" && factor && total && (
        <DetalleDirecto
          titulo={factor.nombre}
          ia={factor.origen === "IA"}
          {...control.detalle}
          descripcion={`Categoría: ${categoria(factor.categoriaId)} · Horas directas`}
        >
          <section className="factor-panel-section">
            <h3>Identificación</h3>
            <dl className="factor-detalle__datos">
              <div>
                <dt>Categoría</dt>
                <dd className="factor-detalle__nombre">
                  {categoria(factor.categoriaId)}
                </dd>
              </div>
              <div>
                <dt>Factor</dt>
                <dd className="factor-detalle__nombre">{factor.nombre}</dd>
              </div>
            </dl>
          </section>
          <section className="factor-panel-section">
            <h3>
              {factor.origen === "IA"
                ? "Comentarios y alcance generado por IA"
                : "Comentarios"}
            </h3>
            <div className="factor-detalle__comentario">
              {factor.comentario || "—"}
            </div>
          </section>
          <section className="factor-panel-section">
            <h3>Distribución en horas</h3>
            <CalculoResumenFactor
              datos={[
                ["Horas Equipo Desarrollo", formatearHoras(total.desarrollo)],
                ["Horas Equipo Calidad", formatearHoras(total.calidad)],
              ]}
              total="Total Esfuerzo del Factor"
              horas={formatearHoras(total.total)}
              leyenda="Total Esfuerzo = Horas Desarrollo + Horas Calidad"
            />
          </section>
        </DetalleDirecto>
      )}
      {paraEliminar && (
        <ConfirmarEliminacion
          titulo={`¿Eliminar factor «${paraEliminar.nombre}»?`}
          {...control.modal}
        >
          Se eliminará este factor de la categoría{" "}
          {categoria(paraEliminar.categoriaId)} (
          {describirDistribucion(paraEliminar.horas)}) y se recalcularán
          automáticamente los totales de Factores Estáticos y el esfuerzo
          acumulado. Esta acción no se puede deshacer.
        </ConfirmarEliminacion>
      )}
    </>
  );
}
