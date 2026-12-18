import type {
  DatosAnalisisResponseDTO,
  NecesidadFuncional,
} from "@/models/Analisis/DatosAnalisisResponseDTO";

export type ModuloAnalisis = 1 | 2 | 3 | 4 | 5;
export const MODULOS_ANALISIS: readonly ModuloAnalisis[] = [1, 2, 3, 4, 5];
const tieneTexto = (valor: string): boolean => valor.trim().length > 0;
const tieneElementos = (valores: string[]): boolean => valores.some(tieneTexto);

export function crearAnalisisVacio(): DatosAnalisisResponseDTO {
  return {
    nombre: "",
    descripcion: "",
    objetivo: "",
    problema: "",
    alcance: "",
    restricciones: [],
    entregables: [],
    exclusiones: [],
    necesidades: [],
    requisitosNoFuncionales: [],
    lenguaje: "",
    frameworks: [],
    basesDatos: [],
    herramientas: [],
    integraciones: [],
    riesgos: [],
    observaciones: "",
  };
}
export function crearNecesidadVacia(): NecesidadFuncional {
  return {
    id: crypto.randomUUID(),
    nombre: "",
    detalle: "",
    entregables: [],
    aplicaciones: [],
    criterios: [],
  };
}
export function necesidadCompleta(necesidad: NecesidadFuncional): boolean {
  return (
    tieneTexto(necesidad.nombre) &&
    tieneTexto(necesidad.detalle) &&
    tieneElementos(necesidad.entregables)
  );
}
interface CampoPendiente {
  ruta: string;
  etiqueta: string;
  modulo: ModuloAnalisis;
}
/** Fuente única de campos obligatorios para el formulario, los módulos y la navegación. */
export function camposPendientesAnalisis(
  analisis: DatosAnalisisResponseDTO,
): CampoPendiente[] {
  const pendientes: CampoPendiente[] = [];
  const textos: [keyof DatosAnalisisResponseDTO, string, ModuloAnalisis][] = [
    ["nombre", "Nombre del proyecto", 1],
    ["descripcion", "Descripción", 1],
    ["objetivo", "Objetivo", 1],
    ["problema", "Problema o necesidad", 1],
    ["alcance", "Alcance", 2],
    ["lenguaje", "Lenguaje de programación", 4],
  ];
  for (const [ruta, etiqueta, modulo] of textos) {
    const valor = analisis[ruta];
    if (typeof valor === "string" && !tieneTexto(valor))
      pendientes.push({ ruta, etiqueta, modulo });
  }
  if (!tieneElementos(analisis.entregables))
    pendientes.push({
      ruta: "entregables",
      etiqueta: "Entregables principales",
      modulo: 2,
    });
  if (analisis.necesidades.length === 0)
    pendientes.push({
      ruta: "necesidades",
      etiqueta: "Necesidades funcionales",
      modulo: 3,
    });
  analisis.necesidades.forEach((necesidad, indice) => {
    const prefijo = "Necesidad " + (indice + 1);
    if (!tieneTexto(necesidad.nombre))
      pendientes.push({
        ruta: "necesidades." + necesidad.id + ".nombre",
        etiqueta: prefijo + ": nombre",
        modulo: 3,
      });
    if (!tieneTexto(necesidad.detalle))
      pendientes.push({
        ruta: "necesidades." + necesidad.id + ".detalle",
        etiqueta: prefijo + ": detalle",
        modulo: 3,
      });
    if (!tieneElementos(necesidad.entregables))
      pendientes.push({
        ruta: "necesidades." + necesidad.id + ".entregables",
        etiqueta: prefijo + ": entregables",
        modulo: 3,
      });
  });
  return pendientes;
}
export function camposObligatoriosPendientes(
  analisis: DatosAnalisisResponseDTO,
): string[] {
  return camposPendientesAnalisis(analisis).map((campo) => campo.etiqueta);
}
export function pendientesPorModulo(
  analisis: DatosAnalisisResponseDTO,
): Record<ModuloAnalisis, number> {
  const cantidades: Record<ModuloAnalisis, number> = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  };
  for (const campo of camposPendientesAnalisis(analisis))
    cantidades[campo.modulo] += 1;
  return cantidades;
}
export function contarCamposAnalisis(
  analisis: DatosAnalisisResponseDTO,
): number {
  return 16 + analisis.necesidades.length * 5;
}
/** Cuenta los campos globales y los campos editables de cada necesidad. */
export function contarCamposCompletos(
  analisis: DatosAnalisisResponseDTO,
): number {
  const textos = [
    analisis.nombre,
    analisis.descripcion,
    analisis.objetivo,
    analisis.problema,
    analisis.alcance,
    analisis.lenguaje,
    analisis.observaciones,
  ];
  const listas = [
    analisis.restricciones,
    analisis.entregables,
    analisis.exclusiones,
    analisis.requisitosNoFuncionales,
    analisis.frameworks,
    analisis.basesDatos,
    analisis.herramientas,
    analisis.integraciones,
    analisis.riesgos,
  ];
  return (
    textos.filter(tieneTexto).length +
    listas.filter(tieneElementos).length +
    analisis.necesidades.reduce(
      (total, necesidad) =>
        total +
        Number(tieneTexto(necesidad.nombre)) +
        Number(tieneTexto(necesidad.detalle)) +
        Number(tieneElementos(necesidad.entregables)) +
        Number(tieneElementos(necesidad.aplicaciones)) +
        Number(tieneElementos(necesidad.criterios)),
      0,
    )
  );
}
