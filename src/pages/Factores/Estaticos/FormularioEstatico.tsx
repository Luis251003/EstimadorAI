import { useState } from "react";
import Button from "@/components/Button/Button";
import Etiqueta from "@/components/Etiqueta/Etiqueta";
import FormField from "@/components/FormField/FormField";
import { useEstimacion } from "@/hooks/useEstimacion";
import type { StaticFactor } from "@/models/Factores/Estaticos/Estaticos";
import { formatearHoras } from "@/utils/formatosEstimacion";
import { ComentarioDirecto } from "../Factores/components/CamposDirectos";
import { PanelDirecto } from "../Factores/components/PanelDirecto";
import CalculoResumenFactor from "../Factores/components/CalculoResumenFactor";
import { CamposEquipo, validarEquipo, valoresEquipo } from "./CamposEquipo";
import FormularioCategoria from "./FormularioCategoria";

export default function FormularioEstatico({
  factor,
  onClose,
}: {
  factor: StaticFactor | undefined;
  onClose: () => void;
}) {
  const {
    estimacion: {
      estaticos: { categorias },
    },
    guardarEstaticos,
  } = useEstimacion();
  const [categoriaId, seleccionar] = useState(factor?.categoriaId ?? "");
  const [tocada, tocar] = useState(false);
  const [agregando, abrirCategoria] = useState(false);
  const [campos, cambiar] = useState(() => valoresEquipo(factor));
  const [comentario, comentar] = useState(factor?.comentario ?? "");
  const categoria = categorias.find((item) => item.id === categoriaId);
  const calculo = validarEquipo(campos, factor);
  const cambios =
    categoriaId !== (factor?.categoriaId ?? "") ||
    comentario !== (factor?.comentario ?? "") ||
    JSON.stringify(campos) !== JSON.stringify(valoresEquipo(factor));

  if (agregando)
    return (
      <FormularioCategoria
        onClose={() => abrirCategoria(false)}
        onCrear={seleccionar}
      />
    );
  const guardar = () => {
    const datos = { ...calculo.datos, comentario };
    return guardarEstaticos(
      factor
        ? { accion: "editar", id: factor.id, datos }
        : { accion: "agregarFactor", categoriaId, datos },
    );
  };
  return (
    <PanelDirecto
      titulo={factor ? "Editar factor" : "Agregar factor"}
      onClose={onClose}
      onSave={guardar}
      accion={factor ? "Guardar cambios" : "Agregar factor"}
      valido={Boolean(categoria) && calculo.valido}
      cambios={cambios}
    >
      <section className="factor-panel-section">
        <h3>{factor ? "Identificación" : "Categoría y factor"}</h3>
        <FormField
          label="Categoría"
          required={!factor}
          error={tocada && !categoria}
          etiqueta={
            categoria && (
              <Etiqueta variante="extraido">Distribución por equipo</Etiqueta>
            )
          }
        >
          {factor ? (
            <input
              aria-label="Categoría"
              className="factor-form__grupo"
              value={categoria?.nombre ?? ""}
              readOnly
            />
          ) : (
            <select
              aria-label="Categoría"
              required
              value={categoriaId}
              onBlur={() => tocar(true)}
              aria-invalid={tocada && !categoria}
              onChange={(e) => seleccionar(e.currentTarget.value)}
            >
              <option value="">Selecciona una categoría</option>
              {categorias.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.nombre}
                </option>
              ))}
            </select>
          )}
        </FormField>
        {!factor && (
          <Button
            type="button"
            variant="ghost"
            className="estaticos-form__enlace"
            onClick={() => abrirCategoria(true)}
          >
            + Añadir categoría
          </Button>
        )}
        <CamposEquipo
          campos={campos}
          cambiar={cambiar}
          editar={Boolean(factor)}
        />
      </section>
      <ComentarioDirecto
        valor={comentario}
        onChange={comentar}
        placeholder="Detalle técnico, responsables o supuestos operativos (opcional)..."
      />
      <section className="factor-panel-section">
        <h3>Cálculo en vivo</h3>
        <CalculoResumenFactor
          datos={
            factor
              ? [
                  [
                    "Horas Equipo Desarrollo",
                    formatearHoras(calculo.Desarrollo),
                  ],
                  ["Horas Equipo Calidad", formatearHoras(calculo.Calidad)],
                ]
              : []
          }
          total="Total Esfuerzo del Factor"
          horas={formatearHoras(calculo.total)}
        />
      </section>
    </PanelDirecto>
  );
}
