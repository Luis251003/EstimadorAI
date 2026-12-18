import { Link } from "react-router-dom";
import PageHeader from "@/components/PageHeader/PageHeader";
import { defaultRoute } from "@/routes/routeDefinitions";
import "@/pages/NoEncontrado/NoEncontradoPage.css";

export default function NoEncontradoPage() {
  return (
    <section className="no-encontrado-page">
      <PageHeader
        eyebrow="Error 404"
        title="Esta página no existe"
        description="Comprueba la dirección o utiliza el menú para ir a un módulo."
      />
      <Link to={defaultRoute} className="no-encontrado-page__link">
        Volver a Análisis
      </Link>
    </section>
  );
}
