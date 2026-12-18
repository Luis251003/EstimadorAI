import { Link } from "react-router-dom";
import Icon from "@/components/Icon/Icon";
import "@/layouts/IconRail/IconRail.css";
export default function IconRail({ onDrafts }: { onDrafts: () => void }) {
  return (
    <nav className="icon-rail" aria-label="Secciones principales">
      <Link
        to="/analisis"
        className="is-active"
        title="Estimación"
        aria-label="Estimación"
        aria-current="page"
      >
        <Icon name="estimate" />
        <span>Estimación</span>
      </Link>
      <button disabled title="Dashboard" aria-label="Dashboard">
        <Icon name="dashboard" />
        <span>Dashboard</span>
      </button>
      <button
        disabled
        title="Reportes · Próximamente"
        aria-label="Reportes, próximamente"
      >
        <Icon name="reports" />
        <span>Reportes</span>
      </button>
      <button
        onClick={onDrafts}
        title="Historial · Cargar borrador"
        aria-label="Historial: cargar borrador"
      >
        <Icon name="history" />
        <span>Historial</span>
      </button>
    </nav>
  );
}
