import { useRef, useState, type DragEvent } from "react";
import Button from "@/components/Button/Button";
import Icon from "@/components/Icon/Icon";
import { FORMATOS_DOCUMENTO } from "@/services/analisis/documentos";

interface DocumentoDropzoneProps {
  onSelect: (file: File) => void;
  showSelectButton?: boolean;
}

export default function DocumentoDropzone({
  onSelect,
  showSelectButton = false,
}: DocumentoDropzoneProps) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const select = () => input.current?.click();
  const onDrop = (event: DragEvent<HTMLElement>) => {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files[0];
    if (file) onSelect(file);
  };
  const content = (
    <>
      <span className="document-dropzone__icon">
        <Icon name="cloud-upload" size={24} />
      </span>
      <strong>Arrastra tu documento aquí o haz clic para seleccionarlo</strong>
      {showSelectButton && (
        <Button className="document-dropzone__select" onClick={select}>
          Seleccionar archivo
        </Button>
      )}
      <small>Formatos admitidos: Excel, Word y PDF</small>
    </>
  );
  const className =
    "document-dropzone" + (dragging ? " document-dropzone--dragging" : "");
  return (
    <>
      <input
        ref={input}
        className="document-input"
        type="file"
        accept={FORMATOS_DOCUMENTO}
        aria-label={
          showSelectButton
            ? "Archivo del documento"
            : "Seleccionar documento del proyecto"
        }
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          if (file) onSelect(file);
          event.currentTarget.value = "";
        }}
      />
      {showSelectButton ? (
        <div
          className={className}
          onClick={(event) => {
            if (
              event.target instanceof Element &&
              !event.target.closest("button")
            )
              select();
          }}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
        >
          {content}
        </div>
      ) : (
        <button
          type="button"
          className={className}
          onClick={select}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
        >
          {content}
        </button>
      )}
    </>
  );
}
