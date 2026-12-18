import type { ReactNode } from "react";
import Icon, { type IconName } from "@/components/Icon/Icon";
import Etiqueta from "@/components/Etiqueta/Etiqueta";
import "@/components/SectionCard/SectionCard.css";
interface SectionCardProps {
  number: number;
  title: string;
  icon: IconName;
  expanded: boolean;
  onToggle: () => void;
  pendingCount: number;
  optional?: boolean;
  children: ReactNode;
}
export default function SectionCard({
  number,
  title,
  icon,
  expanded,
  onToggle,
  pendingCount,
  optional = false,
  children,
}: SectionCardProps) {
  const panelId = "module-panel-" + number;
  return (
    <section
      className="section-card"
      id={"analisis-modulo-" + number}
      aria-labelledby={"module-title-" + number}
    >
      <h2 className="section-card__heading" id={"module-title-" + number}>
        <button
          type="button"
          className="section-card__toggle"
          onClick={onToggle}
          aria-expanded={expanded}
          aria-controls={panelId}
          aria-description={
            optional
              ? "Todo opcional"
              : pendingCount === 0
                ? "Completo"
                : pendingCount === 1
                  ? "1 obligatorio pendiente"
                  : pendingCount + " obligatorios pendientes"
          }
          data-module-toggle
        >
          <span className="section-card__icon" aria-hidden="true">
            <Icon name={icon} size={18} />
          </span>
          <span className="section-card__title">
            Módulo {number}: {title}
          </span>
          {optional ? (
            <Etiqueta variante="todo-opcional" />
          ) : (
            <span
              className={
                "section-card__state" +
                (pendingCount === 0 ? " section-card__state--complete" : "")
              }
            >
              {pendingCount === 0 ? (
                <>
                  <Icon name="check" size={12} />
                  Completo
                </>
              ) : pendingCount === 1 ? (
                "1 obligatorio pendiente"
              ) : (
                pendingCount + " obligatorios pendientes"
              )}
            </span>
          )}
          <Icon
            name="chevron-down"
            size={16}
            className={"section-card__chevron" + (expanded ? " is-open" : "")}
          />
        </button>
      </h2>
      <div className="section-card__content" id={panelId} hidden={!expanded}>
        {children}
      </div>
    </section>
  );
}
