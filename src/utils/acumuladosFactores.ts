import { factoresTabDefinitions, type TabId } from "@/config/pestanasFactores";
import type { EstadoEstimacion } from "@/models/Estimacion/EstadoEstimacion";
import { calcularEstaticos } from "@/utils/calculoEstaticos";
import { resumirFactores } from "@/utils/calculoFactores";
import { sumarRequerimientos } from "@/utils/calculoRequerimientos";
import { calcularTotalesRiesgos } from "@/utils/calculoRiesgos";
import { calcularSoporteIto } from "@/utils/calculoSoporteIto";
import { calcularTesting } from "@/utils/calculoTesting";

type Horas = number | null;
type Indicadores = {
  base: Horas;
  esfuerzoFactores: Horas;
  esfuerzoAcumulado: Horas;
};

export function acumularFactores(base: Horas, esfuerzos: Record<TabId, Horas>) {
  const resultado = {} as Record<TabId, Indicadores>;
  let previo = base;
  for (const { id } of factoresTabDefinitions) {
    const esfuerzo = esfuerzos[id];
    const acumulado: Horas =
      previo === null || esfuerzo === null ? null : previo + esfuerzo;
    resultado[id] = {
      base: previo,
      esfuerzoFactores: esfuerzo,
      esfuerzoAcumulado: acumulado,
    };
    previo = acumulado;
  }
  return resultado;
}

export function calcularPestanasFactores(estado: EstadoEstimacion) {
  const { esfuerzo, cantidad, validos } = sumarRequerimientos(
    estado.requerimientos,
    estado.analisis.lenguaje,
  );
  const base = cantidad > 0 && cantidad === validos ? esfuerzo : null;
  const comunes = resumirFactores(estado.factores, esfuerzo);
  const testing = calcularTesting(estado.actividadesTesting, base);
  const estaticos = calcularEstaticos(estado.estaticos);
  const soporteIto = calcularSoporteIto(estado.soporteIto);
  const riesgos = calcularTotalesRiesgos(estado.riesgos);
  const indicadores = acumularFactores(base, {
    "comunes-especificos":
      estado.factoresInicializados && base !== null
        ? comunes.esfuerzoFactores
        : null,
    testing: estado.testingInicializado ? testing.total : null,
    estaticos: estado.estaticosInicializados ? estaticos.total : null,
    "soporte-ito": estado.soporteItoInicializado ? soporteIto.total : null,
    riesgos: estado.riesgosInicializados ? riesgos.total : null,
  });
  return { indicadores, comunes, testing, estaticos, soporteIto, riesgos };
}
