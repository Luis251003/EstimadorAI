import { useEffect, useMemo, useState } from "react";
import { useEstimacion } from "@/hooks/useEstimacion";
import { calcularResumenEstimacion } from "@/utils/calculoResumen";
import {
  calcularRolesCostos,
  motivoBloqueoRoles,
} from "@/utils/calculoRolesCostos";

export function useRolesCostos() {
  const { estimacion, guardando, guardarRolesCostos, completarRolesCostos } =
    useEstimacion();
  const [errorInicio, setErrorInicio] = useState("");
  const { rolesCostos, rolesCostosInicializados } = estimacion;
  const resumen = useMemo(
    () => calcularResumenEstimacion(estimacion).totales,
    [estimacion],
  );
  const calculo = useMemo(
    () => calcularRolesCostos(rolesCostos, resumen.horas, resumen.total),
    [rolesCostos, resumen],
  );

  useEffect(() => {
    if (rolesCostosInicializados || guardando || errorInicio) return;
    void guardarRolesCostos({ accion: "inicializar" }).catch(
      (error: unknown) => {
        setErrorInicio(
          error instanceof Error
            ? error.message
            : "No se pudo cargar la propuesta de roles.",
        );
      },
    );
  }, [errorInicio, guardando, guardarRolesCostos, rolesCostosInicializados]);

  const { distribucionValida, esfuerzoConsistente } = calculo;
  const horasAsignadas = calculo.totales.horasAsignadas;
  useEffect(() => {
    if (import.meta.env.DEV && distribucionValida && !esfuerzoConsistente) {
      console.warn(
        "Roles y Tarifa: las horas por rol redondeadas difieren del total de Resumen.",
        {
          horasAsignadas,
          esfuerzoResumen: resumen.total,
        },
      );
    }
  }, [distribucionValida, esfuerzoConsistente, horasAsignadas, resumen.total]);

  return {
    ...calculo,
    guardando,
    guardarRolesCostos,
    completarRolesCostos,
    motivoBloqueo: motivoBloqueoRoles(calculo),
    errorInicio,
    reintentar: () => setErrorInicio(""),
  };
}
