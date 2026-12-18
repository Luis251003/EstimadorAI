import Etiqueta from "@/components/Etiqueta/Etiqueta";
import Button from "@/components/Button/Button";
import Checkbox from "@/components/Checkbox/Checkbox";
import Icon from "@/components/Icon/Icon";
import {
  FORMATOS_EXPORTACION,
  SECTIONS_EXPORTABLES,
  EXPORTACION_EXCEL_HABILITADA,
  MENSAJES,
} from "@/config/documentoFinal";
import type {
  ExportSelection,
  FormatoDocumentoId,
} from "@/models/DocumentoFinal/DocumentoFinal";

export default function ExportPanel({
  seleccion,
  observaciones,
  generando,
  bloqueo,
  fallido,
  onCambioSeccion,
  onObservaciones,
  onDescargar,
}: {
  seleccion: ExportSelection;
  observaciones: string;
  bloqueo: string;
  fallido: FormatoDocumentoId | null;
  generando: FormatoDocumentoId | null;
  onCambioSeccion: (id: keyof ExportSelection, marcada: boolean) => void;
  onObservaciones: (valor: string) => void;
  onDescargar: (formato: FormatoDocumentoId) => void;
}) {
  const ninguna = !Object.values(seleccion).some(Boolean);
  const causa =
    bloqueo || (ninguna ? MENSAJES.vacio : generando ? MENSAJES.ocupado : "");
  return (
    <aside className="export-panel" aria-labelledby="export-panel-titulo">
      <h2 id="export-panel-titulo">Opciones de Exportación</h2>
      <p>Selecciona el contenido y formato de descarga.</p>
      <div className="export-panel__secciones">
        {SECTIONS_EXPORTABLES.map((seccion) => (
          <Checkbox
            key={seccion.id}
            checked={seleccion[seccion.id]}
            onChange={(marcada) => onCambioSeccion(seccion.id, marcada)}
          >
            {seccion.etiqueta}
          </Checkbox>
        ))}
      </div>
      <label className="export-panel__observaciones">
        Observaciones adicionales para el cliente (opcional)
        <textarea
          maxLength={500}
          value={observaciones}
          placeholder="Ej. Validez de la oferta: 15 días calendario..."
          onChange={(event) => onObservaciones(event.target.value)}
        />
      </label>
      <div className="export-panel__botones" aria-live="polite">
        {FORMATOS_EXPORTACION.map((formato) => {
          const pendiente =
            formato.id === "excel" && !EXPORTACION_EXCEL_HABILITADA;
          const motivo = pendiente ? MENSAJES.excel : causa;
          return (
            <div
              className="documento-ayuda"
              key={formato.id}
              tabIndex={motivo ? 0 : undefined}
              aria-label={motivo || undefined}
              title={motivo || undefined}
            >
              <Button
                variant={formato.variante}
                disabled={!!motivo}
                aria-disabled={!!motivo}
                aria-busy={generando === formato.id}
                onClick={() => onDescargar(formato.id)}
              >
                {generando === formato.id && (
                  <Icon name="loader" size={14} className="spin" />
                )}
                {formato.etiqueta}
                {pendiente && (
                  <Etiqueta variante="opcional">{MENSAJES.pendiente}</Etiqueta>
                )}
              </Button>
              {motivo && <span role="tooltip">{motivo}</span>}
            </div>
          );
        })}
        {fallido && (
          <div role="alert" className="notice notice--danger">
            {MENSAJES.error}
            <Button disabled={!!causa} onClick={() => onDescargar(fallido)}>
              {MENSAJES.reintentar}
            </Button>
          </div>
        )}
      </div>
    </aside>
  );
}
