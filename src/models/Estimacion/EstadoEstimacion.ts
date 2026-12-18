import type { DatosAnalisisResponseDTO } from "@/models/Analisis/DatosAnalisisResponseDTO";
import type { EtapaId } from "@/models/Estimacion/EtapaId";
import type { Factor } from "@/models/Factores/Factor";
import type { RolGestion } from "@/models/Factores/Gestion";
import type { ActividadTesting } from "@/models/Factores/Testing";
import type { EvaluacionTesting } from "@/models/Factores/TestingResponseDTO";
import type { Estaticos } from "@/models/Factores/Estaticos";
import type { ItoProfile } from "@/models/Factores/SoporteIto";
import type { RiskFactor } from "@/models/Factores/Riesgos";
import type { RolPerfil } from "@/models/RolesCostos/RolesCostos";
import type { PhaseConfig } from "@/models/Cronograma/Cronograma";
import type { ExportSelection } from "@/models/DocumentoFinal/DocumentoFinal";
import type { MatrizDistribucion } from "@/models/FasesCostos/FasesCostos";
import type {
  EstadoDiasGestion,
  PestanaDiasGestion,
} from "@/models/DiasGestion/DiasGestion";
import type { Requerimiento } from "@/models/Requerimientos/Requerimiento";

export type EstadoEtapa =
  | "bloqueada"
  | "pendiente"
  | "completada"
  | "desactualizada";

export interface EstadoEstimacion {
  id: string;
  analisis: DatosAnalisisResponseDTO;
  etapaActual: EtapaId;
  estadosEtapas: Record<EtapaId, EstadoEtapa>;
  extraidos: string[];
  requerimientos: Requerimiento[];
  avisosEstimacion?: string[];
  proximoCodigoRequerimiento: number;
  factores: Factor[];
  factoresInicializados: boolean;
  rolesGestion: RolGestion[];
  gestionInicializada: boolean;
  actividadesTesting: ActividadTesting[];
  testingInicializado: boolean;
  evaluacionTesting?: EvaluacionTesting;
  estaticos: Estaticos;
  estaticosInicializados: boolean;
  soporteIto: ItoProfile[];
  soporteItoInicializado: boolean;
  riesgos: RiskFactor[];
  riesgosInicializados: boolean;
  rolesCostos: RolPerfil[];
  rolesCostosInicializados: boolean;
  diasGestion: EstadoDiasGestion;
  pestanaDiasGestion: PestanaDiasGestion;
  cronograma: PhaseConfig[];
  documentoObservaciones: string;
  documentoSeleccion: ExportSelection;
  documentoFinalizado: boolean;
  matrizDistribucionFases: MatrizDistribucion;
  matrizDistribucionInicializada: boolean;
}
