import Pestanas from "@/components/Pestanas/Pestanas";
import { factoresTabDefinitions, type TabId } from "@/config/pestanasFactores";

export default function PestanasFactores({ seccion }: { seccion: TabId }) {
  return (
    <Pestanas
      seccion={seccion}
      opciones={factoresTabDefinitions}
      prefijo="factores"
      titulo="Factores de ajuste"
    />
  );
}
