import { porFase, type PorFase } from "@/utils/porFase";
import { calcularSoporteIto } from "@/utils/calculoSoporteIto";
import {
  FASES,
  PORCENTAJES_INICIALES_FASES,
  CATEGORIA_POR_FASE_ESTATICA,
} from "@/config/fasesCostos";
import type { EstadoEstimacion } from "@/models/Estimacion/EstadoEstimacion";
import type {
  CeldasPorFase,
  MatrizDistribucion,
  FaseId,
} from "@/models/FasesCostos/FasesCostos";
import type { RolPerfil } from "@/models/RolesCostos/RolesCostos";
import { calcularEstaticos } from "@/utils/calculoEstaticos";
import { calcularRolesCostos } from "@/utils/calculoRolesCostos";
import { calcularResumenEstimacion } from "@/utils/calculoResumen";

function distribucionInicial({ disciplina }: RolPerfil): PorFase<number> {
  const inicial =
    disciplina === "desarrollo" || disciplina === "calidad"
      ? PORCENTAJES_INICIALES_FASES[disciplina]
      : [];
  return Object.fromEntries(
    FASES.map(({ id }, indice) => [id, inicial[indice] ?? 0]),
  ) as PorFase<number>;
}

export function crearMatrizDistribucion(
  roles: readonly RolPerfil[],
  anterior: MatrizDistribucion = {},
): MatrizDistribucion {
  return Object.fromEntries(
    roles.map((rol) => [rol.id, anterior[rol.id] ?? distribucionInicial(rol)]),
  );
}

export function sumaDistribucionRol(fila: Record<FaseId, number>): number {
  return FASES.reduce(
    (total, fase) =>
      total + (Number.isFinite(fila[fase.id]) ? fila[fase.id] : 0),
    0,
  );
}

export function tienePorcentajeValido(porcentaje: number): boolean {
  return Number.isFinite(porcentaje) && porcentaje >= 0 && porcentaje <= 100;
}

export function porcentajesHeredadosIto(
  estimacion: EstadoEstimacion,
): PorFase<number> {
  const { etapas, total } = calcularSoporteIto(estimacion.soporteIto);
  return porFase((id) => (total > 0 ? (etapas[id] / total) * 100 : 0));
}

export function horasEstaticasPorFase(
  estimacion: EstadoEstimacion,
  rol: RolPerfil,
  horasRol: number,
  grupos = calcularEstaticos(estimacion.estaticos).grupos,
): PorFase<number> {
  const result = porFase(() => 0);
  const disciplina = rol.disciplina;
  if (
    horasRol <= 0 ||
    (disciplina !== "desarrollo" && disciplina !== "calidad")
  )
    return result;
  // Al conservar el primero en un empate, el orden coincide con Roles y Tarifa.
  const receptor = estimacion.rolesCostos.reduce<RolPerfil | undefined>(
    (mejor, candidato) =>
      candidato.disciplina === disciplina &&
      (!mejor || candidato.porcentaje > mejor.porcentaje)
        ? candidato
        : mejor,
    undefined,
  );
  if (rol.id !== receptor?.id) return result;

  const cab = grupos.get(CATEGORIA_POR_FASE_ESTATICA.cab)?.[disciplina] ?? 0;
  const pir = grupos.get(CATEGORIA_POR_FASE_ESTATICA.pir)?.[disciplina] ?? 0;
  // Se conserva el límite existente para que un exceso de fijos no produzca saldo negativo.
  const escala = cab + pir > horasRol ? horasRol / (cab + pir) : 1;
  result.cab = cab * escala;
  result.pir = pir * escala;
  return result;
}

// El saldo técnico se reparte únicamente entre las fases no estáticas.
// Para una matriz anterior de seis columnas se conservan los pesos relativos.
function pesosDeReparto(
  rol: RolPerfil,
  matriz: PorFase<number>,
): PorFase<number> {
  if (rol.disciplina === "ito") return matriz;
  const saldo = FASES.filter((fase) => fase.tipo !== "estatica");
  const suma = saldo.reduce((total, fase) => total + matriz[fase.id], 0);
  const conPesosEstaticos = matriz.cab > 0 || matriz.pir > 0;
  // Si una matriz antigua solo ponderaba CAB y PIR, no hay proporciones
  // recuperables para el saldo. Usamos la matriz inicial de la disciplina.
  if (
    conPesosEstaticos &&
    suma === 0 &&
    (rol.disciplina === "desarrollo" || rol.disciplina === "calidad")
  ) {
    return distribucionInicial(rol);
  }
  const ajustar = suma > 0 && conPesosEstaticos;
  return porFase((id) => {
    if (id === "cab" || id === "pir") return 0;
    return ajustar ? (matriz[id] / suma) * 100 : matriz[id];
  });
}

// Una sola regla para el cálculo continuo de Días y Gestión y para las décimas
// del consolidado. La unidad y el redondeo del producto los define el consumidor.
export function repartirSaldo(
  total: number,
  fijas: PorFase<number>,
  pesos: PorFase<number>,
  aplicarPorcentaje: (saldo: number, porcentaje: number) => number,
): PorFase<number> {
  const saldo = Math.max(0, total - fijas.cab - fijas.pir);
  return porFase((id) => fijas[id] + aplicarPorcentaje(saldo, pesos[id]));
}

export function horasPorFaseRol(
  estimacion: EstadoEstimacion,
  rol: RolPerfil,
  horasRol: number,
  matriz: PorFase<number>,
  fijas = horasEstaticasPorFase(estimacion, rol, horasRol),
  pesos = pesosDeReparto(
    rol,
    rol.disciplina === "ito" ? porcentajesHeredadosIto(estimacion) : matriz,
  ),
): PorFase<number> {
  if (
    !Number.isFinite(horasRol) ||
    horasRol <= 0 ||
    rol.disciplina === "gestion"
  )
    return porFase(() => 0);
  return repartirSaldo(
    horasRol,
    fijas,
    pesos,
    (saldo, porcentaje) => saldo * (porcentaje / 100),
  );
}

export function totalDistribuido(filas: readonly CeldasPorFase[]): number {
  return filas.reduce(
    (total, fila) =>
      total + FASES.reduce((suma, fase) => suma + (fila[fase.id] ?? 0), 0),
    0,
  );
}

export function faseMayorInversionHoras(filas: readonly CeldasPorFase[]) {
  let mayor: { fase: FaseId; horas: number; porcentaje: number } | null = null;
  const total = totalDistribuido(filas);
  for (const fase of FASES) {
    const horas = filas.reduce((suma, fila) => suma + (fila[fase.id] ?? 0), 0);
    if (!mayor || horas > mayor.horas) {
      mayor = {
        fase: fase.id,
        horas,
        porcentaje: total > 0 ? (horas / total) * 100 : 0,
      };
    }
  }
  return mayor;
}

export interface FilaHorasRolFase {
  rol: RolPerfil;
  horasRol: number | null;
  editable: boolean;
  porcentajes: PorFase<number>;
  pesos: PorFase<number>;
  horas: Record<FaseId, number>;
  estaticos: Record<FaseId, number>;
  suma: number | null;
  valida: boolean;
}

export function obtenerHorasPorRolYFase(
  estimacion: EstadoEstimacion,
  matrizPersonalizada?: MatrizDistribucion,
): FilaHorasRolFase[] {
  const resumen = calcularResumenEstimacion(estimacion).totales;
  const roles = calcularRolesCostos(
    estimacion.rolesCostos,
    resumen.horas,
    resumen.total,
  );
  const matriz =
    matrizPersonalizada ??
    crearMatrizDistribucion(
      estimacion.rolesCostos,
      estimacion.matrizDistribucionFases,
    );
  const porcentajesIto = porcentajesHeredadosIto(estimacion);
  const { grupos } = calcularEstaticos(estimacion.estaticos);

  return roles.grupos.flatMap((grupo) =>
    grupo.roles.map((fila) => {
      const rol = fila.rol;
      const horasRol =
        rol.disciplina === "gestion" ? null : fila.horasAsignadas;
      const editable =
        rol.disciplina === "desarrollo" || rol.disciplina === "calidad";
      const porcentajes =
        rol.disciplina === "ito"
          ? porcentajesIto
          : porFase((id) => matriz[rol.id]?.[id] ?? 0);
      const pesos = pesosDeReparto(rol, porcentajes);
      const estaticos = horasEstaticasPorFase(
        estimacion,
        rol,
        horasRol ?? 0,
        grupos,
      );
      const horas = horasPorFaseRol(
        estimacion,
        rol,
        horasRol ?? 0,
        porcentajes,
        estaticos,
        pesos,
      );
      const suma =
        editable && (horasRol ?? 0) > 0
          ? sumaDistribucionRol(porcentajes)
          : null;
      const valida =
        editable && (horasRol ?? 0) > 0
          ? Math.abs((suma ?? 0) - 100) <= 1e-9
          : true;
      return {
        rol,
        horasRol,
        editable,
        porcentajes,
        pesos,
        horas,
        estaticos,
        suma,
        valida,
      };
    }),
  );
}
