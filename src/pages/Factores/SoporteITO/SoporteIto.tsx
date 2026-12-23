import ConfirmarEliminacion from "@/components/Modal/ConfirmarEliminacion";
import { useEstimacion } from "@/hooks/useEstimacion";
import { useAccionesDirectas } from "../Factores/hooks/useAccionesDirectas";
import DetalleIto from "./DetalleIto";
import FormularioIto from "./FormularioIto";
import TablaIto from "./TablaIto";
import "./SoporteIto.css";

export default function SoporteIto() {
  const { estimacion, calculoFactores, guardarSoporteIto } = useEstimacion();
  const control = useAccionesDirectas(
    estimacion.soporteIto,
    (id) => guardarSoporteIto({ accion: "eliminar", id }),
    (perfil) => `Perfil «${perfil.especialidad}» eliminado`,
  );
  const { panel, seleccionado, paraEliminar } = control;

  return (
    <>
      <TablaIto
        calculo={calculoFactores.soporteIto}
        agregar={control.agregar}
        {...control.acciones}
      />
      {panel?.modo === "detalle" && seleccionado && (
        <DetalleIto perfil={seleccionado} {...control.detalle} />
      )}
      {panel && panel.modo !== "detalle" && (
        <FormularioIto perfil={seleccionado} onClose={control.cerrar} />
      )}
      {paraEliminar && (
        <ConfirmarEliminacion
          titulo={`¿Eliminar «${paraEliminar.especialidad}»?`}
          {...control.modal}
        >
          Se eliminará este perfil de Soporte ITO, se recalculará el tiempo y el
          esfuerzo acumulado.
        </ConfirmarEliminacion>
      )}
    </>
  );
}
