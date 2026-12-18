import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Button from "@/components/Button/Button";
import Icon from "@/components/Icon/Icon";
import BrandMark from "@/layouts/Navbar/BrandMark";
import "@/layouts/Navbar/Navbar.css";

interface NavbarProps {
  name: string;
  onNew: () => void;
  onSave: () => void;
  onLogout: () => void;
  dirty: boolean;
  saving: boolean;
}
export default function Navbar({
  name,
  onNew,
  onSave,
  onLogout,
  dirty,
  saving,
}: NavbarProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);
  return (
    <header className="navbar">
      <Link className="navbar__brand" to="/analisis">
        <BrandMark />
        <span>Estimador</span>
      </Link>
      <div className="navbar__context">
        <div className="navbar__estimate" title={name || "Nueva estimación"}>
          <span className="navbar__dot" />
          <span className="navbar__estimate-name">
            {name || "Nueva estimación"}
          </span>
          {dirty && (
            <span className="visually-hidden"> · Cambios sin guardar</span>
          )}
        </div>
      </div>
      <div className="navbar__actions">
        <Button icon="save" onClick={onSave} disabled={saving}>
          Guardar borrador
        </Button>
        <Button variant="primary" icon="plus" onClick={onNew}>
          Nueva estimación
        </Button>
        <div
          className="navbar__user"
          ref={menuRef}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setOpen(false);
              menuRef.current?.querySelector("button")?.focus();
            }
          }}
        >
          <button
            className="navbar__avatar"
            aria-label="Menú de usuario"
            aria-expanded={open}
            aria-controls="user-menu"
            onClick={() => setOpen(!open)}
          >
            LM
          </button>
          {open && (
            <div className="navbar__menu" id="user-menu">
              <button
                onClick={() => {
                  setOpen(false);
                  onLogout();
                }}
              >
                <Icon name="logout" size={16} />
                Cerrar sesión
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
