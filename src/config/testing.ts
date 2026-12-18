export const METODOS_TESTING = {
  desarrollo: "Porcentaje sobre Base de Desarrollo",
  uat1: "Porcentaje sobre UAT 1 (UAT Impact)",
  fijo: "Horas fijas directas",
} as const;

export const EQUIPO_TESTING = "Calidad";
// TODO: confirmar la longitud máxima del nombre de una actividad.
export const MAX_NOMBRE_TESTING = 200;
export const MAX_PORCENTAJE_TESTING = 100;
// TODO: confirmar las horas sugeridas al agregar una actividad.
export const HORAS_SUGERIDAS_TESTING = 16;

// Solo para el modo simulado y la identificación de borradores anteriores.
export const PROPUESTA_TESTING = [
  {
    id: "testing-uat-1",
    nombre: "UAT / System Testing & Certification",
    metodo: "desarrollo",
    parametro: 30,
    referenciaUat1: true,
  },
  {
    id: "testing-uat-2",
    nombre: "UAT Ciclo 2",
    metodo: "uat1",
    parametro: 20,
    referenciaUat1: false,
  },
  {
    id: "testing-regresion",
    nombre: "Pruebas de regresión",
    metodo: "fijo",
    parametro: 12,
    referenciaUat1: false,
  },
] as const;
