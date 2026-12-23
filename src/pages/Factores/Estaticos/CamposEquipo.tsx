import type { StaticFactor } from "@/models/Factores/Estaticos/Estaticos";
import { totalFactorEstatico } from "@/utils/calculoEstaticos";
import { nombreEstaticoValido } from "@/utils/factoresDirectosSchema";
import { leerHorasEditadas } from "@/utils/horasDirectas";
import { HorasDirectas, NombreDirecto } from "../Factores/components/CamposDirectos";

export function valoresEquipo(factor?: StaticFactor) {
  return {
    nombre: factor?.nombre ?? "",
    Desarrollo: (factor?.horas.Desarrollo ?? 0).toFixed(1),
    Calidad: (factor?.horas.Calidad ?? 0).toFixed(1),
  };
}

type Campos = ReturnType<typeof valoresEquipo>;

export function validarEquipo(campos: Campos, factor?: StaticFactor) {
  const Desarrollo = leerHorasEditadas(
    campos.Desarrollo,
    factor?.horas.Desarrollo,
    true,
  );
  const Calidad = leerHorasEditadas(
    campos.Calidad,
    factor?.horas.Calidad,
    true,
  );
  const horas = { Desarrollo: Desarrollo ?? 0, Calidad: Calidad ?? 0 };
  const validas = Desarrollo !== null && Calidad !== null;
  return {
    datos: { nombre: campos.nombre.trim(), horas, comentario: "" },
    valido: validas && nombreEstaticoValido(campos.nombre),
    total: validas ? totalFactorEstatico(horas).total : null,
    Desarrollo,
    Calidad,
  };
}

export function CamposEquipo({
  campos,
  cambiar,
  editar = false,
  enCategoria = false,
}: {
  campos: Campos;
  cambiar: (campos: Campos) => void;
  editar?: boolean;
  enCategoria?: boolean;
}) {
  const nombre = (
    <NombreDirecto
      etiqueta={editar ? "Nombre del factor / actividad" : "Nombre del factor"}
      valor={campos.nombre}
      placeholder="Ej. Rollback y plan de contingencia"
      onChange={(valor) => cambiar({ ...campos, nombre: valor })}
    />
  );
  const horas = (
    <div className="factor-form__distribucion">
      {(["Desarrollo", "Calidad"] as const).map((equipo) => (
        <HorasDirectas
          key={equipo}
          requerido
          etiqueta={(enCategoria ? "Horas " : "Horas Equipo ") + equipo}
          valor={campos[equipo]}
          onChange={(valor) => cambiar({ ...campos, [equipo]: valor })}
        />
      ))}
    </div>
  );
  if (enCategoria)
    return (
      <>
        {nombre}
        {horas}
      </>
    );
  return (
    <>
      {nombre}
      <section className="factor-panel-section">
        <h3>
          {editar
            ? "Distribución directa de horas"
            : "Distribución de horas por equipo"}
        </h3>
        {horas}
        {editar && (
          <p className="factor-form__ayuda">
            Ingresa directamente las horas requeridas por cada equipo.
          </p>
        )}
      </section>
    </>
  );
}
