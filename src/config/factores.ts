import type { DatosFactor } from "@/models/Factores/Factor";

// El Word fija los porcentajes base. TODO: confirmar la distribución inicial por equipo.
export const DISTRIBUCION_SUGERIDA = { desarrollo: 50, calidad: 50 } as const;
// TODO: confirmar con el agente los porcentajes iniciales de factores específicos.
export const PORCENTAJES_ESPECIFICOS = {
  tecnologia: 5,
  complejidad: 2,
} as const;

export const CATALOGO_FACTORES_COMUNES: readonly DatosFactor[] = [
  {
    grupo: "comunes",
    nombre: "Documentación",
    descripcion: "",
    porcentajeBase: 10,
    porcentajeDesarrollo: 90,
    porcentajeCalidad: 10,
    comentario: "",
  },
  {
    grupo: "comunes",
    nombre: "Quality Control",
    descripcion: "",
    porcentajeBase: 5,
    porcentajeDesarrollo: 100,
    porcentajeCalidad: 0,
    comentario: "",
  },
  {
    grupo: "comunes",
    nombre: "Entrenamiento de usuario",
    descripcion: "",
    porcentajeBase: 0,
    porcentajeDesarrollo: 100,
    porcentajeCalidad: 0,
    comentario: "",
  },
  {
    grupo: "comunes",
    nombre: "Developer Quality Assurance",
    descripcion: "",
    porcentajeBase: 5,
    porcentajeDesarrollo: 100,
    porcentajeCalidad: 0,
    comentario: "",
  },
  {
    grupo: "comunes",
    nombre: "Pruebas de rendimiento",
    descripcion: "",
    porcentajeBase: 0,
    porcentajeDesarrollo: 100,
    porcentajeCalidad: 0,
    comentario: "",
  },
  {
    grupo: "comunes",
    nombre: "Pruebas de seguridad (SSA)",
    descripcion: "",
    porcentajeBase: 0,
    porcentajeDesarrollo: 100,
    porcentajeCalidad: 0,
    comentario: "",
  },
];
export const PORCENTAJE_BASE_MAXIMO = 100;
