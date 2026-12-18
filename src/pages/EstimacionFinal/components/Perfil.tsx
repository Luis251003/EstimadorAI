import Etiqueta from "@/components/Etiqueta/Etiqueta";
import type { RolPerfil } from "@/models/RolesCostos/RolesCostos";

export default function Perfil({ rol }: { rol: RolPerfil }) {
  return (
    <th scope="row">
      <span className="fases-costos-tabla__rol">
        {rol.nombre}
        {rol.esIA && <Etiqueta variante="ia" />}
      </span>
    </th>
  );
}
