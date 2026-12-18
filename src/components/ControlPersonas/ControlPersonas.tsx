import Icon from "@/components/Icon/Icon";
import "@/components/ControlPersonas/ControlPersonas.css";

export default function ControlPersonas({
  valor,
  min = 1,
  max = 5,
  nombreRol,
  onChange,
}: {
  valor: number;
  min?: number;
  max?: number;
  nombreRol: string;
  onChange: (siguiente: number) => void;
}) {
  return (
    <div
      className="control-personas"
      role="group"
      aria-label={`Personas para ${nombreRol}`}
    >
      <button
        type="button"
        className="control-personas__boton"
        aria-label={`Disminuir personas de ${nombreRol}`}
        disabled={valor <= min}
        onClick={() => onChange(Math.max(min, valor - 1))}
      >
        <Icon name="minus" size={12} />
      </button>
      <span className="control-personas__valor" aria-live="polite">
        {valor}
      </span>
      <button
        type="button"
        className="control-personas__boton"
        aria-label={`Aumentar personas de ${nombreRol}`}
        disabled={valor >= max}
        onClick={() => onChange(Math.min(max, valor + 1))}
      >
        <Icon name="plus" size={12} />
      </button>
    </div>
  );
}
