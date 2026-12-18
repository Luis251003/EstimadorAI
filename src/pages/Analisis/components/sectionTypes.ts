import type { FocusEvent } from "react";
import type { DatosAnalisisResponseDTO } from "@/models/Analisis/DatosAnalisisResponseDTO";
import type { ControlModulo } from "@/pages/Analisis/utils/modulosAnalisis";
export type UpdateAnalisis = <K extends keyof DatosAnalisisResponseDTO>(
  field: K,
  value: DatosAnalisisResponseDTO[K],
  confirmar?: boolean | string,
) => void;
export interface AnalisisSectionProps {
  datos: DatosAnalisisResponseDTO;
  update: UpdateAnalisis;
  extraidos: string[];
  control: ControlModulo;
  campoValidado: (ruta: string) => boolean;
  onFieldBlur: (ruta: string, event: FocusEvent<HTMLDivElement>) => void;
  necesidadesCompletas: Record<string, boolean>;
}
