import SegmentedControl from "@/components/SegmentedControl/SegmentedControl";
import { VISTAS_ESTIMACION_FINAL } from "@/config/estimacionFinal";
import type { VistaFases } from "@/models/FasesCostos/FasesCostos";

export interface ViewToggleProps {
  vista: VistaFases;
  onChange: (vista: VistaFases) => void;
}

export default function ViewToggle({ vista, onChange }: ViewToggleProps) {
  return (
    <SegmentedControl
      label="Unidad de la distribución"
      options={VISTAS_ESTIMACION_FINAL}
      value={vista}
      onChange={onChange}
    />
  );
}
