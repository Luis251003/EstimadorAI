export type PruebaTesting =
  | "uat_system_testing_certification"
  | "uat_ciclo_2"
  | "pruebas_regresion";

export const PRUEBA_TESTING_LABEL: Record<PruebaTesting, string> = {
  uat_system_testing_certification: "UAT / System Testing & Certification",
  uat_ciclo_2: "UAT Ciclo 2",
  pruebas_regresion: "Pruebas de regresión",
};

export interface TestingDTO {
  nombre: PruebaTesting;
  porcentaje: number;      // % sobre las horas de desarrollo base (0-100)
  justificacion: string;
}

export interface TestingResponseDTO {
  testing: TestingDTO[];
}
