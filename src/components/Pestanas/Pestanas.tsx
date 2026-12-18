import { useRef, type KeyboardEvent } from "react";
import { useNavigate } from "react-router-dom";

interface Pestana {
  id: string;
  path: string;
  label: string;
}

export default function Pestanas({
  seccion,
  opciones,
  prefijo,
  titulo,
}: {
  seccion: string;
  opciones: readonly Pestana[];
  prefijo: string;
  titulo: string;
}) {
  const navigate = useNavigate();
  const botones = useRef<(HTMLButtonElement | null)[]>([]);

  function manejarTecla(
    event: KeyboardEvent<HTMLButtonElement>,
    indice: number,
  ): void {
    let siguiente: number;
    if (event.key === "ArrowRight") siguiente = (indice + 1) % opciones.length;
    else if (event.key === "ArrowLeft")
      siguiente = (indice - 1 + opciones.length) % opciones.length;
    else if (event.key === "Home") siguiente = 0;
    else if (event.key === "End") siguiente = opciones.length - 1;
    else return;
    event.preventDefault();
    const destino = opciones[siguiente];
    if (!destino) return;
    botones.current[siguiente]?.focus();
    navigate(destino.path);
  }

  return (
    <div className="factores-pestanas" role="tablist" aria-label={titulo}>
      {opciones.map((pestana, indice) => (
        <button
          key={pestana.id}
          ref={(elemento) => {
            botones.current[indice] = elemento;
          }}
          id={prefijo + "-tab-" + pestana.id}
          type="button"
          role="tab"
          aria-selected={seccion === pestana.id}
          aria-controls={prefijo + "-panel-" + pestana.id}
          tabIndex={seccion === pestana.id ? 0 : -1}
          onClick={() => navigate(pestana.path)}
          onKeyDown={(event) => manejarTecla(event, indice)}
        >
          {pestana.label}
        </button>
      ))}
    </div>
  );
}
