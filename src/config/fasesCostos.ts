import { getStepNumber } from "@/config/steps";
import type { FaseId, PoliticaFases } from "@/models/FasesCostos/FasesCostos";
import type { PerfilGestion } from "@/models/Factores/Gestion";

interface FaseConfig {
  id: FaseId;
  columna: string;
  nombre: (typeof catalogoFases)[number]["nombre"];
  diasIniciales: number;
  asignacionInicial: number;
  kpi: string;
  distribucion: string;
  tipo: "gestion" | "curva" | "estatica";
  curva?: number;
}

const catalogoFases = [
  {
    id: "planificacion",
    diasIniciales: 10,
    asignacionInicial: 40,
    distribucion: "Planificación",
    columna: "Planif.",
    nombre: "Planificación",
    kpi: "Planificación",
    tipo: "gestion",
  },
  {
    id: "analisis",
    diasIniciales: 5,
    asignacionInicial: 45,
    distribucion: "Análisis y diseño",
    columna: "Análisis",
    nombre: "Análisis & Diseño",
    kpi: "Análisis & Diseño",
    tipo: "curva",
    curva: 27,
  },
  {
    id: "desarrollo",
    diasIniciales: 11,
    asignacionInicial: 35,
    distribucion: "Desarrollo y PU",
    columna: "Des. & P.U.",
    nombre: "Desarrollo & P. Unitarias",
    kpi: "Desarrollo & P.U.",
    tipo: "curva",
    curva: 58,
  },
  {
    id: "certificacion",
    diasIniciales: 8,
    asignacionInicial: 30,
    distribucion: "Pruebas",
    columna: "Certif.",
    nombre: "Pruebas Certificación",
    kpi: "Pruebas Certificación",
    tipo: "curva",
    curva: 15,
  },
  {
    id: "cab",
    diasIniciales: 2,
    asignacionInicial: 70,
    distribucion: "Implementación",
    columna: "CAB/Impl.",
    nombre: "CAB e Implementación",
    kpi: "CAB/Impl.",
    tipo: "estatica",
  },
  {
    id: "pir",
    diasIniciales: 10,
    asignacionInicial: 20,
    distribucion: "PIR y cierre",
    columna: "PIR/Cierre",
    nombre: "PIR, Transferencia, Cierre",
    kpi: "PIR/Cierre",
    tipo: "estatica",
  },
] as const;

export const FASES: readonly FaseConfig[] = catalogoFases;

export const SUBTITULO_DISTRIBUCION = `Visualiza la distribución de horas y presupuesto (PEN) a lo largo de las ${FASES.length} fases del ciclo de vida del proyecto.`;

export const VISTAS_FASES = {
  horas: {
    etiqueta: "Horas (h)",
    subtitulo: `Gestión e ITO heredan su distribución de Etapa ${getStepNumber("factores")}; Desarrollo y Calidad aplican la matriz porcentual sobre su saldo de construcción y pruebas.`,
  },
  costo: {
    etiqueta: "Costo (PEN)",
    subtitulo:
      "Presupuesto calculado multiplicando las horas de cada fase por la tarifa horaria (PEN) del rol.",
  },
} as const;

export const PERFIL_GESTION_POR_ROL: Readonly<
  Record<string, PerfilGestion | undefined>
> = {
  "jefe-proyecto": "Jefe de Proyecto",
};

export const CATEGORIA_POR_FASE_ESTATICA = {
  cab: "cab",
  pir: "pir-transfer",
} as const;

export const POLITICA_FASES: PoliticaFases = {
  estaticasPorRol: {
    desarrollo: "desarrolladores-senior",
    calidad: "tester-sr",
  },
  saldoCalidadCertificacion: true,
};

export const PORCENTAJES_INICIALES_FASES: Record<
  "desarrollo" | "calidad",
  readonly number[]
> = {
  desarrollo: [0, 27, 58, 15, 0, 0],
  calidad: [0, 0, 0, 100, 0, 0],
};
