import { useEffect, useId, useRef, useState } from "react";
import Button from "@/components/Button/Button";
import Icon from "@/components/Icon/Icon";
import "@/components/FilterPopover/FilterPopover.css";
interface Option<T extends string> {
  value: T;
  label: string;
}
interface Props<T extends string> {
  label: string;
  title: string;
  options: readonly Option<T>[];
  value: readonly T[];
  onApply: (next: T[]) => void;
}
export default function FilterPopover<T extends string>({
  label,
  title,
  options,
  value,
  onApply,
}: Props<T>) {
  const [open, setOpen] = useState(false),
    [draft, setDraft] = useState<T[]>([]),
    [alignRight, setAlignRight] = useState(false);
  const root = useRef<HTMLDivElement>(null),
    trigger = useRef<HTMLButtonElement>(null),
    id = useId();
  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target))
        setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);
  function toggle() {
    if (!open) {
      setDraft([...value]);
      const bounds = root.current?.getBoundingClientRect();
      const width = Math.min(
        window.innerWidth <= 560 ? 330 : 370,
        window.innerWidth - 48,
      );
      setAlignRight(
        Boolean(bounds && bounds.left + width > window.innerWidth - 24),
      );
    }
    setOpen(!open);
  }
  function choose(option: T) {
    setDraft((current) =>
      current.includes(option)
        ? current.filter((item) => item !== option)
        : [...current, option],
    );
  }
  return (
    <div
      className="filter-popover"
      ref={root}
      onBlur={(event) => {
        if (
          event.relatedTarget &&
          !event.currentTarget.contains(event.relatedTarget)
        )
          setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.preventDefault();
          event.stopPropagation();
          setOpen(false);
          trigger.current?.focus();
        }
      }}
    >
      <button
        type="button"
        ref={trigger}
        className={
          "filter-popover__trigger" + (value.length ? " is-applied" : "")
        }
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={id}
        onClick={toggle}
      >
        {label}
        <Icon name="chevron-down" size={13} />
      </button>
      {open && (
        <div
          className={"filter-popover__panel" + (alignRight ? " is-right" : "")}
          id={id}
          role="dialog"
          aria-label={title}
        >
          <h2>{title}</h2>
          <div className="filter-popover__options">
            {options.map((option) => (
              <button
                type="button"
                key={option.value}
                aria-pressed={draft.includes(option.value)}
                onClick={() => choose(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
          <div className="filter-popover__footer">
            <small>*Puedes elegir múltiples opciones</small>
            <Button
              variant="primary"
              onClick={() => {
                onApply([...draft]);
                setOpen(false);
                trigger.current?.focus();
              }}
            >
              Aplicar
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
