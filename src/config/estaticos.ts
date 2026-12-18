export const MAX_NOMBRE_ESTATICO = 200;
type FactorBase = readonly [
  nombre: string,
  desarrollo: number,
  calidad: number,
  motivoIA?: string,
];

export const CATALOGO_ESTATICOS: readonly {
  id: string;
  nombre: string;
  factores: readonly FactorBase[];
}[] = [
  {
    id: "cab",
    nombre: "CAB & Implementation",
    factores: [
      [
        "CAB",
        4,
        1,
        "Preparación de la sesión CAB y verificación del pase a producción.",
      ],
      ["Soporte a Implementación en producción y Ratificación", 4, 0],
    ],
  },
  {
    id: "pruebas-usuarios",
    nombre: "Pruebas Usuarios",
    factores: [["Pruebas Usuarios", 4, 10]],
  },
  {
    id: "pir-transfer",
    nombre: "PIR + Transfer",
    factores: [
      [
        "PIR",
        40,
        40,
        "Periodo de estabilización post-implementación (Post Implementation Review) con soporte conjunto de desarrollo y certificación.",
      ],
      ["Transfer to Maintenance", 6, 0],
      ["Cierre", 1, 0],
    ],
  },
  {
    id: "preparacion-ambiente",
    nombre: "Preparación de ambiente",
    factores: [
      [
        "Preparación de ambiente, Congelamiento y Despliegue - No Productivo",
        0,
        12,
        "Generación data, script SQL, búsqueda de data, generación de ticket para cierres diarios y mensuales (Ambiente Exclusivo de Calidad).",
      ],
    ],
  },
  {
    id: "misc",
    nombre: "Misc",
    factores: [
      ["CAI, CAR", 4, 0],
      ["Generación de Datos", 4, 0],
      [
        "Mesa técnica CORE",
        6,
        0,
        "Coordinación técnica y revisión de la integración con el sistema CORE.",
      ],
    ],
  },
];
