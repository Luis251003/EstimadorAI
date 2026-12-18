import {
  useId,
  useLayoutEffect,
  useRef,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import Icon, { type IconName } from "@/components/Icon/Icon";
import { lockModalScroll } from "@/utils/modalScrollLock";
import "@/components/Modal/Modal.css";
interface ModalProps {
  title: ReactNode;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  onClose: () => void;
  wide?: boolean;
  size?: "compact" | "default" | "wide";
  showClose?: boolean;
  closeDisabled?: boolean;
  titleIcon?: IconName;
  tone?: "neutral" | "danger" | "success";
  disableBackdropClose?: boolean;
  className?: string;
  badge?: ReactNode;
  closeLabel?: string;
  role?: "dialog" | "alertdialog";
  describedBy?: string;
}

function mantenerFoco(event: KeyboardEvent<HTMLDialogElement>) {
  if (event.key !== "Tab" || event.defaultPrevented) return;

  const modal = event.currentTarget;
  const controles = Array.from(
    modal.querySelectorAll<HTMLElement>(
      'button, input, select, textarea, a[href], [tabindex], [contenteditable="true"]',
    ),
  ).filter(
    (control) =>
      control.tabIndex >= 0 &&
      !control.matches(":disabled") &&
      !control.closest("[inert]") &&
      control.getClientRects().length > 0 &&
      getComputedStyle(control).visibility === "visible",
  );
  const activo = modal.ownerDocument.activeElement;
  const primero = controles[0];
  const ultimo = controles.at(-1);
  const destino = event.shiftKey ? ultimo : primero;
  const limite = event.shiftKey ? primero : ultimo;

  if (
    !destino ||
    activo === limite ||
    !controles.some((control) => control === activo)
  ) {
    event.preventDefault();
    (destino ?? modal).focus();
  }
}

export default function Modal({
  title,
  description,
  children,
  footer,
  onClose,
  wide = false,
  size = "default",
  showClose = true,
  closeDisabled = false,
  titleIcon,
  tone = "neutral",
  disableBackdropClose = false,
  className = "",
  badge,
  closeLabel = "Cerrar modal",
  role = "dialog",
  describedBy,
}: ModalProps) {
  const dialog = useRef<HTMLDialogElement>(null),
    headingId = useId(),
    descriptionId = useId();
  useLayoutEffect(() => {
    const element = dialog.current;
    const apertura = element?.ownerDocument.activeElement;
    const unlock = lockModalScroll();
    if (element && !element.open) element.showModal();
    return () => {
      element?.close();
      unlock();
      if (apertura instanceof HTMLElement && apertura.isConnected)
        apertura.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={dialog}
      className={
        "modal modal--" +
        (wide ? "wide" : size) +
        " modal--" +
        tone +
        " " +
        className
      }
      role={role}
      aria-modal="true"
      aria-labelledby={headingId}
      aria-describedby={description ? descriptionId : describedBy}
      onKeyDown={mantenerFoco}
      onCancel={(event) => {
        event.preventDefault();
        if (!closeDisabled) onClose();
      }}
      onClick={(event) => {
        if (
          event.target === event.currentTarget &&
          !closeDisabled &&
          !disableBackdropClose
        )
          onClose();
      }}
    >
      <header className="modal__header">
        <div className="modal__title-group">
          {badge}
          <h2 id={headingId}>
            {titleIcon && (
              <span className="modal__title-icon">
                <Icon name={titleIcon} size={18} />
              </span>
            )}
            {title}
          </h2>
          {description && <p id={descriptionId}>{description}</p>}
        </div>
        {showClose && (
          <button
            type="button"
            className="icon-button"
            disabled={closeDisabled}
            aria-label={closeLabel}
            onClick={onClose}
          >
            <Icon name="x" size={17} />
          </button>
        )}
      </header>
      <div className="modal__body">{children}</div>
      {footer && <footer className="modal__footer">{footer}</footer>}
    </dialog>
  );
}
