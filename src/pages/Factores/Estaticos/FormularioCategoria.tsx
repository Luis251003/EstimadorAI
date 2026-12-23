import { useState } from "react";
import Button from "@/components/Button/Button";
import { useEstimacion } from "@/hooks/useEstimacion";
import {
  claveNombreEstatico,
  ERROR_CATEGORIA_DUPLICADA,
  nombreEstaticoValido,
} from "@/utils/factoresDirectosSchema";
import { formatearHoras } from "@/utils/formatosEstimacion";
import CalculoResumenFactor from "../Factores/components/CalculoResumenFactor";
import { NombreDirecto } from "../Factores/components/CamposDirectos";
import { PanelDirecto } from "../Factores/components/PanelDirecto";
import { CamposEquipo, validarEquipo, valoresEquipo } from "./CamposEquipo";

const nuevaFila = () => ({ id: crypto.randomUUID(), campos: valoresEquipo() });

export default function FormularioCategoria({
  onClose,
  onCrear,
}: {
  onClose: () => void;
  onCrear: (id: string) => void;
}) {
  const {
    estimacion: { estaticos },
    guardarEstaticos,
  } = useEstimacion();
  const [nombre, cambiar] = useState("");
  const [filas, actualizar] = useState<ReturnType<typeof nuevaFila>[]>([]);
  const duplicada = estaticos.categorias.some(
    (c) => claveNombreEstatico(c.nombre) === claveNombreEstatico(nombre),
  );
  const calculos = filas.map((fila) => validarEquipo(fila.campos));
  const valido =
    nombreEstaticoValido(nombre) &&
    !duplicada &&
    calculos.every((item) => item.valido);
  const total = calculos.reduce((suma, item) => suma + (item.total ?? 0), 0);
  async function guardar() {
    const id = crypto.randomUUID();
    await guardarEstaticos({
      accion: "agregarCategoria",
      id,
      nombre,
      factores: calculos.map((item) => item.datos),
    });
    onCrear(id);
  }
  return (
    <PanelDirecto
      titulo="Agregar categoría"
      accion="Crear categoría"
      valido={valido}
      cambios={Boolean(nombre || filas.length)}
      onClose={onClose}
      onSave={guardar}
    >
      <section className="factor-panel-section">
        <h3>Definición de la categoría</h3>
        <NombreDirecto
          etiqueta="Nombre de la categoría"
          valor={nombre}
          onChange={cambiar}
          invalido={duplicada}
          error={duplicada ? ERROR_CATEGORIA_DUPLICADA : ""}
        />
      </section>
      <section className="factor-panel-section">
        {filas.length > 0 && <h3>Primer factor de la categoría</h3>}
        {filas.map((fila) => (
          <div key={fila.id} className="estaticos-form__factor">
            <CamposEquipo
              enCategoria
              campos={fila.campos}
              cambiar={(campos) =>
                actualizar(
                  filas.map((item) =>
                    item.id === fila.id ? { ...item, campos } : item,
                  ),
                )
              }
            />
            <Button
              variant="ghost"
              type="button"
              className="estaticos-form__enlace"
              onClick={() =>
                actualizar(filas.filter((item) => item.id !== fila.id))
              }
            >
              Quitar
            </Button>
          </div>
        ))}
        <Button
          variant="ghost"
          type="button"
          className="estaticos-form__enlace"
          onClick={() => actualizar([...filas, nuevaFila()])}
        >
          {filas.length
            ? "+ Añadir otro factor a esta categoría"
            : "+ Añadir factor a esta categoría"}
        </Button>
      </section>
      <section className="factor-panel-section">
        <h3>Cálculo en vivo</h3>
        <CalculoResumenFactor
          total="Total Categoría"
          horas={formatearHoras(total)}
        />
      </section>
    </PanelDirecto>
  );
}
