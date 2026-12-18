import "@/components/Switch/Switch.css";

export default function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={"switch" + (checked ? " is-active" : "")}
      onClick={() => onChange(!checked)}
    >
      <span />
    </button>
  );
}
