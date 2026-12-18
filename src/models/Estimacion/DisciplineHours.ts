export interface DisciplineHours {
  gestion: number;
  desarrollo: number;
  calidad: number;
  ito: number;
}

export type DisciplinaHoras = keyof DisciplineHours;
