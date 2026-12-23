import type { ReactNode } from "react";
import type { StaticCategory, StaticFactor } from "@/models/Factores/Estaticos/Estaticos";
import { formatearHoras } from "@/utils/formatosEstimacion";
import type {
  calcularEstaticos,
  TotalesHorasEstaticas,
} from "@/utils/calculoEstaticos";
import {
  AccionesFila,
  NombreFactor,
  type AccionesDirectas,
} from "../Factores/components/AccionesDirectas";
import "./Estaticos.css";

function FilaStaticFactor({
  factor,
  categoria,
  total,
  ...acciones
}: AccionesDirectas & {
  factor: StaticFactor;
  categoria: string;
  total: TotalesHorasEstaticas;
}) {
  return (
    <tr
      className={
        acciones.eliminarId === factor.id
          ? "fila-eliminando"
          : total.total === 0
            ? "estaticos-tabla__fila-cero"
            : undefined
      }
    >
      <td className="estaticos-tabla__categoria">{categoria}</td>
      <NombreFactor factor={factor} />
      <td className="factores-tabla__numero estaticos-tabla__horas-fila">
        {formatearHoras(total.total)}
      </td>
      <td className="factores-tabla__numero">
        {formatearHoras(total.desarrollo)}
      </td>
      <td className="factores-tabla__numero">
        {formatearHoras(total.calidad)}
      </td>
      <AccionesFila factor={factor} {...acciones} />
    </tr>
  );
}

function FilaTotalEstatico({
  titulo,
  horas,
  subtotal = false,
}: {
  titulo: string;
  horas: TotalesHorasEstaticas;
  subtotal?: boolean;
}) {
  return (
    <tr className={subtotal ? "estaticos-tabla__subtotal" : undefined}>
      <th scope="row" colSpan={2}>
        {titulo}
      </th>
      <td
        className={
          "factores-tabla__numero " +
          (subtotal ? "estaticos-tabla__horas-fila" : "estaticos-tabla__total")
        }
      >
        {formatearHoras(horas.total)}
      </td>
      <td className="factores-tabla__numero estaticos-tabla__desglose">
        {formatearHoras(horas.desarrollo)}
      </td>
      <td className="factores-tabla__numero estaticos-tabla__desglose">
        {formatearHoras(horas.calidad)}
      </td>
      <td />
    </tr>
  );
}

type Calculo = ReturnType<typeof calcularEstaticos>;

export default function TablaEstaticos({
  categorias,
  factores,
  calculo,
  agregarFactor,
  ...acciones
}: AccionesDirectas & {
  categorias: readonly StaticCategory[];
  factores: readonly StaticFactor[];
  calculo: Calculo;
  agregarFactor: ReactNode;
}) {
  const grupos = categorias.map((categoria) => ({
    categoria,
    items: factores.filter((factor) => factor.categoriaId === categoria.id),
  }));

  return (
    <section
      className="factores-bloque bloque-directos"
      aria-labelledby="titulo-factores-estaticos"
    >
      <header className="factores-bloque__header">
        <div>
          <h2 id="titulo-factores-estaticos">Factores Estáticos</h2>
          <p>
            Distribución directa en horas para Desarrollo y Calidad, agrupada
            por categoría.
          </p>
        </div>
        <div className="estaticos-bloque__acciones">{agregarFactor}</div>
      </header>
      <div className="factores-tabla-scroll">
        <table
          className="factores-tabla estaticos-tabla tabla-por-equipo"
          aria-labelledby="titulo-factores-estaticos"
        >
          <colgroup>
            <col />
            <col />
            <col />
            <col />
            <col />
            <col />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">Categoría</th>
              <th scope="col">Factor</th>
              <th scope="col" className="factores-tabla__numero">
                Horas Totales
              </th>
              <th scope="col" className="factores-tabla__numero">
                Equipo Desarrollo (h)
              </th>
              <th scope="col" className="factores-tabla__numero">
                Equipo Calidad (h)
              </th>
              <th scope="col" className="factores-tabla__acciones-titulo">
                Acciones
              </th>
            </tr>
          </thead>
          {grupos.map(({ categoria, items }) => {
            const subtotal = calculo.grupos.get(categoria.id);
            return (
              <tbody key={categoria.id}>
                {!items.length && (
                  <tr>
                    <td className="estaticos-tabla__categoria">
                      {categoria.nombre}
                    </td>
                    <td colSpan={5}>Aún no hay factores en esta categoría.</td>
                  </tr>
                )}
                {items.map((factor, indice) => {
                  const horas = calculo.filas.get(factor.id);
                  return (
                    horas && (
                      <FilaStaticFactor
                        key={factor.id}
                        factor={factor}
                        total={horas}
                        categoria={indice === 0 ? categoria.nombre : ""}
                        {...acciones}
                      />
                    )
                  );
                })}
                {subtotal && (
                  <FilaTotalEstatico
                    titulo={"Subtotal " + categoria.nombre}
                    horas={subtotal}
                    subtotal
                  />
                )}
              </tbody>
            );
          })}
          <tfoot>
            <FilaTotalEstatico
              titulo="Total Factores Estáticos"
              horas={calculo}
            />
          </tfoot>
        </table>
      </div>
    </section>
  );
}
