export const FORMATOS_DOCUMENTO = ".docx,.xlsx,.pdf,.txt";
const TAMANO_MAXIMO_DOCUMENTO = 10 * 1024 * 1024;

export function validarDocumento(archivo: File): string {
  const extension = archivo.name
    .substring(archivo.name.lastIndexOf("."))
    .toLowerCase();
  if (!FORMATOS_DOCUMENTO.split(",").includes(extension)) {
    throw new Error(
      "Selecciona un documento Word (.docx), Excel (.xlsx), PDF (.pdf) o texto (.txt).",
    );
  }
  if (!archivo.size || archivo.size > TAMANO_MAXIMO_DOCUMENTO) {
    throw new Error("Selecciona un documento con contenido de hasta 10 MB.");
  }
  return extension;
}
