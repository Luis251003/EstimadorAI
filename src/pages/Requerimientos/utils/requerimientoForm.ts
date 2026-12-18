import type {
  BorradorRequerimiento,
  Requerimiento,
} from "@/models/Requerimientos/Requerimiento";

export function datosFormulario(
  requerimiento?: Requerimiento,
): BorradorRequerimiento {
  return {
    nombre: requerimiento?.nombre ?? "",
    descripcion: requerimiento?.descripcion ?? "",
    complejidadCodigo: requerimiento?.complejidadCodigo ?? null,
    complejidadRequerimiento: requerimiento?.complejidadRequerimiento ?? null,
    usabilidad: requerimiento?.usabilidad ?? null,
    plataforma: requerimiento?.plataforma ?? "",
    comentario: requerimiento?.comentario ?? "",
    lenguaje: requerimiento?.lenguaje ?? ""
  };
}

export function formularioModificado(
  datos: BorradorRequerimiento,
  iniciales: BorradorRequerimiento,
): boolean {
  return (Object.keys(iniciales) as (keyof BorradorRequerimiento)[]).some(
    (campo) => datos[campo] !== iniciales[campo],
  );
}

export function nombreRepetido(
  nombre: string,
  requerimientos: readonly Requerimiento[],
  idActual?: string,
): boolean {
  const clave = (texto: string): string =>
    texto.normalize("NFKC").trim().replace(/\s+/g, " ").toLocaleLowerCase("es");
  const buscado = clave(nombre);
  return (
    Boolean(buscado) &&
    requerimientos.some(
      (requerimiento) =>
        requerimiento.id !== idActual &&
        clave(requerimiento.nombre) === buscado,
    )
  );
}

export function opcionesConActual(
  opciones: readonly string[],
  actual: string,
): readonly string[] {
  return actual && !opciones.includes(actual) ? [...opciones, actual] : opciones;
}