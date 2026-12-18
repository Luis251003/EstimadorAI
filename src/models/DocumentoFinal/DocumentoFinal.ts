import type { FaseId } from "@/models/FasesCostos/FasesCostos";
import type { RolPerfil } from "@/models/RolesCostos/RolesCostos";

export type SeccionDocumentoId = "resumen" | "perfiles" | "cronograma" | "supuestos";
export type FormatoDocumentoId = "pdf" | "excel" | "word";

export interface SeccionExportable {
  id: SeccionDocumentoId;
  etiqueta: string;
  titulo: string;
}

export interface ExportSelection {
  resumen: boolean;
  perfiles: boolean;
  cronograma: boolean;
  supuestos: boolean;
}

export interface FormatoExportacion {
  id: FormatoDocumentoId;
  etiqueta: string;
  extension: "pdf" | "xlsx" | "docx";
  variante: "primary" | "secondary";
}

export interface DocumentoKpis {
  esfuerzoTotal: number | null;
  fuentesConsolidadas: number;
  presupuestoTotal: number | null;
  horizonteSemanas: number;
  duracionDias: number;
  perfilesActivos: number;
  picoFtes: number | null;
  fasePico: string | null;
}

export interface DocumentoDisciplina {
  id: "gestion" | "desarrollo" | "calidad" | "ito";
  nombre: string;
  horas: number;
  porcentaje: number;
}

export interface DocumentoPerfil {
  rol: RolPerfil;
  tarifaPen: number;
  horas: number;
  costoPen: number;
}

export interface FasePlan {
  color: string;
  textoClaro: boolean;
  id: FaseId;
  nombre: string;
  dias: number;
  semanasActivas: number[];
  duracion: string;
  horas: number;
  costoPen: number | null;
}

export interface DocumentoFinalCabecera {
  titulo: string;
  fechaEmision: string;
  moneda: "Soles (PEN)";
  jornadaHorasPorDia: number;
}

export interface SeccionDocumento {
  id: SeccionDocumentoId | "observaciones";
  titulo: string;
  texto: string[];
  tabla?: TablaDocumento;
}
export interface TablaDocumento {
  columnas: string[];
  filas: { valores: string[]; atenuada: boolean }[];
  pie?: string[];
}
export interface Indicador { etiqueta: string; valor: string; detalle?: string }
export interface OpcionesExportacion { seleccion: ExportSelection; observaciones: string }
export interface DocumentoFinal {
  fechaISO: string;
  meta: string;
  indicadores: Indicador[];
  secciones: SeccionDocumento[];
  meses: number[][];
  bloqueos: import("@/config/steps").StepDefinition[];
  diferenciaHoras: number;

  cabecera: DocumentoFinalCabecera;
  kpis: DocumentoKpis;
  disciplinas: DocumentoDisciplina[];
  perfiles: DocumentoPerfil[];
  fases: FasePlan[];
  supuestos: string[];
  observaciones: string;

  totalHorasPerfiles: number;
  totalCostoPerfiles: number | null;
}

export type DocumentoFinalModel = DocumentoFinal;
export interface EntradaHistorial extends OpcionesExportacion {
  id: string;
  nombre: string;
  fecha: string;
  horas: number;
  presupuesto: number;
  semanas: number;
  modelo: DocumentoFinal;
  estimacion: import("@/models/Estimacion/EstadoEstimacion").EstadoEstimacion;
}

export interface Exportador {
  generar(modelo: DocumentoFinal): Promise<Blob>;
}
