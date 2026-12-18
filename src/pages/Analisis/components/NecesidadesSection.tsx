import { useEffect, useState } from "react";
import Button from "@/components/Button/Button";
import ConfirmarEliminacion from "@/components/Modal/ConfirmarEliminacion";
import SectionCard from "@/components/SectionCard/SectionCard";
import NecesidadCard from "@/pages/Analisis/components/NecesidadCard";
import type { AnalisisSectionProps } from "@/pages/Analisis/components/sectionTypes";
import { crearNecesidadVacia } from "@/utils/analisisValidation";
export default function NecesidadesSection({
  datos,
  update,
  extraidos,
  control,
  campoValidado,
  onFieldBlur,
  necesidadesCompletas,
}: AnalisisSectionProps) {
  const [expanded, setExpanded] = useState<string[]>([]);
  const [eliminarId, setEliminarId] = useState<string | null>(null);
  const eliminar = datos.necesidades.find(
    (necesidad) => necesidad.id === eliminarId,
  );
  const ids = datos.necesidades.map((necesidad) => necesidad.id).join("|");
  useEffect(() => {
    const primeraIncompleta = datos.necesidades.find(
      (necesidad) => !necesidadesCompletas[necesidad.id],
    );
    setExpanded((prev) => {
      const existentes = prev.filter((id) =>
        datos.necesidades.some((necesidad) => necesidad.id === id),
      );
      return existentes.length
        ? existentes
        : primeraIncompleta
          ? [primeraIncompleta.id]
          : [];
    });
  }, [ids]);
  function add() {
    const nueva = crearNecesidadVacia();
    update("necesidades", [...datos.necesidades, nueva], true);
    setExpanded((prev) => [...prev, nueva.id]);
  }
  function duplicate(id: string) {
    const original = datos.necesidades.find((necesidad) => necesidad.id === id);
    if (!original) return;
    const copia = { ...structuredClone(original), id: crypto.randomUUID() };
    const index = datos.necesidades.findIndex(
      (necesidad) => necesidad.id === id,
    );
    const siguientes = [...datos.necesidades];
    siguientes.splice(index + 1, 0, copia);
    update("necesidades", siguientes, true);
    setExpanded((prev) => [...prev, copia.id]);
  }
  return (
    <SectionCard
      number={3}
      title="Necesidades funcionales"
      icon="checklist"
      {...control}
    >
      {datos.necesidades.length === 0 && campoValidado("necesidades") && (
        <p className="necesidades-required" role="alert">
          Este campo es obligatorio
        </p>
      )}
      <div className="necesidades-list">
        {datos.necesidades.map((necesidad, index) => (
          <NecesidadCard
            key={necesidad.id}
            necesidad={necesidad}
            numero={index + 1}
            expanded={expanded.includes(necesidad.id)}
            completa={necesidadesCompletas[necesidad.id] ?? false}
            campoValidado={campoValidado}
            onFieldBlur={onFieldBlur}
            extraidos={extraidos}
            onToggle={() =>
              setExpanded((prev) =>
                prev.includes(necesidad.id)
                  ? prev.filter((id) => id !== necesidad.id)
                  : [...prev, necesidad.id],
              )
            }
            onChange={(value, confirmar) =>
              update(
                "necesidades",
                datos.necesidades.map((actual) =>
                  actual.id === value.id ? value : actual,
                ),
                confirmar,
              )
            }
            onDuplicate={() => duplicate(necesidad.id)}
            onDelete={() => setEliminarId(necesidad.id)}
          />
        ))}
      </div>
      <Button icon="plus" onClick={add} className="necesidades-add">
        Agregar necesidad
      </Button>
      {eliminar && (
        <ConfirmarEliminacion
          titulo="¿Eliminar la necesidad?"
          onClose={() => setEliminarId(null)}
          onConfirm={() => {
            update(
              "necesidades",
              datos.necesidades.filter(
                (necesidad) => necesidad.id !== eliminar.id,
              ),
              true,
            );
            setExpanded((prev) => prev.filter((id) => id !== eliminar.id));
            setEliminarId(null);
          }}
        >
          Se eliminará «{eliminar.nombre.trim() || "Nueva necesidad"}» con todos
          sus campos. Esta acción no se puede deshacer.
        </ConfirmarEliminacion>
      )}
    </SectionCard>
  );
}
