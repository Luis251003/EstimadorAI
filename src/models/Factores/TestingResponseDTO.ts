import type { ActividadTesting } from "@/models/Factores/Testing";

export const CRITERIOS_TESTING = [
  "funcional",
  "integraciones",
  "criticidad",
  "impacto",
  "requisitos",
  "ambiente",
  "automatizacion",
  "historial",
] as const;

export interface TestingResponseDTO {
  actividades: (ActividadTesting & {
    origen: "IA";
    aplica: boolean;
    horas: number;
  })[];
  baseDesarrollo: number;
  totalHoras: number;
  puntaje: number;
  nivel: "muy bajo" | "bajo" | "medio" | "alto" | "muy alto";
  criterios: Record<
    (typeof CRITERIOS_TESTING)[number],
    {
      puntaje: number | null;
      evidencia: string;
    }
  >;
  rangoHoras: [number, number];
  avisos: string[];
}

// Conservamos la propuesta original separada de las filas editables.
export interface EvaluacionTesting {
  huella: string;
  respuesta: TestingResponseDTO;
}
