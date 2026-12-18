import { FASES, PERFIL_GESTION_POR_ROL } from "@/config/fasesCostos";
import type {
  CeldasPorFase,
  FaseEstatica,
  FaseId,
  FaseMayorInversion,
  FasesTotals,
  FuentesFases,
  RolFasesRow,
} from "@/models/FasesCostos/FasesCostos";
import type { RolRow } from "@/models/RolesCostos/RolesCostos";
import { redondearHalfUp } from "@/utils/redondeo";

type Celda = number | null;
type Distribucion = Pick<RolFasesRow, "horas" | "modo" | "motivo">;

export function crearHorasPorFase(
  valor: Partial<CeldasPorFase> = {},
): CeldasPorFase {
  return mapearFases((id) => (valor[id] === undefined ? 0 : valor[id]));
}

export function mapearFases(fn: (id: FaseId) => Celda): CeldasPorFase {
  return Object.fromEntries(
    FASES.map(({ id }) => [id, fn(id)]),
  ) as CeldasPorFase;
}

function sumar(celdas: readonly Celda[]): Celda {
  let total = 0;
  for (const celda of celdas) {
    if (celda === null || !Number.isFinite(celda)) return null;
    total += celda;
  }
  return Number.isFinite(total) ? total : null;
}

export function sumarPorFase(filas: readonly CeldasPorFase[]): CeldasPorFase {
  return mapearFases((id) => sumar(filas.map((fila) => fila[id])));
}

const totalFases = (celdas: CeldasPorFase) =>
  sumar(FASES.map(({ id }) => celdas[id]));
const perfilGestion = (fila: RolRow) =>
  PERFIL_GESTION_POR_ROL[fila.rol.id] ?? fila.rol.nombre;
const coincide = (a: Celda, b: Celda, precision: number) =>
  a !== null &&
  b !== null &&
  redondearHalfUp(a, precision) === redondearHalfUp(b, precision);
const igualdadNumerica = (a: number, b: number) =>
  Math.abs(a - b) <=
  Number.EPSILON * Math.max(1, Math.abs(a), Math.abs(b)) * FASES.length;

function pendiente(motivo: string): Distribucion {
  return { horas: mapearFases(() => null), modo: "pendiente", motivo };
}

function heredada(
  horas: CeldasPorFase | undefined,
  asignadas: number,
  modo: "gestion" | "ito",
): Distribucion {
  const disciplina = modo === "gestion" ? "Gestión" : "ITO";
  if (!horas)
    return pendiente(
      `Vincula los perfiles de ${disciplina} con su distribución de Factores.`,
    );
  const motivo = coincide(totalFases(horas), asignadas, 1)
    ? null
    : `Las horas por fase de ${disciplina} en Factores difieren de las horas asignadas en Roles y Tarifa.`;
  return { horas, modo, motivo };
}

function requiereAsignacion(estaticas: FaseEstatica): boolean {
  return estaticas.cab !== 0 || estaticas.pir !== 0;
}

function distribuirConstruccion(
  fila: RolRow,
  asignadas: number,
  fuentes: FuentesFases,
  roles: readonly RolRow[],
): Distribucion {
  const disciplina =
    fila.rol.disciplina === "calidad" ? "calidad" : "desarrollo";
  const estaticas = fuentes.estaticas[disciplina];
  const receptorId = fuentes.politica.estaticasPorRol[disciplina];
  const receptor = roles.find(
    (item) => item.rol.id === receptorId && item.rol.disciplina === disciplina,
  );
  const totalEstatico = sumar([estaticas.cab, estaticas.pir]);
  const asignacionPendiente =
    requiereAsignacion(estaticas) &&
    (!receptor ||
      totalEstatico === null ||
      receptor.horasAsignadas === null ||
      totalEstatico > receptor.horasAsignadas);
  const asignadasEstaticas =
    fila.rol.id === receptorId ? estaticas : { cab: 0, pir: 0 };
  const cab =
    asignacionPendiente && estaticas.cab !== 0 ? null : asignadasEstaticas.cab;
  const pir =
    asignacionPendiente && estaticas.pir !== 0 ? null : asignadasEstaticas.pir;
  const sumaEstatica = sumar([cab, pir]);
  const saldo = sumaEstatica === null ? null : asignadas - sumaEstatica;
  const nombre = disciplina === "calidad" ? "Calidad" : "Desarrollo";
  const motivo = asignacionPendiente
    ? `Falta una asignación por rol para las horas de CAB/Implementación o PIR/Cierre de ${nombre}.`
    : disciplina === "calidad" &&
        !fuentes.politica.saldoCalidadCertificacion &&
        saldo !== 0
      ? "Falta confirmar el reparto del saldo de Calidad."
      : null;
  const horas = mapearFases((id) => {
    if (id === "cab") return cab;
    if (id === "pir") return pir;
    if (disciplina === "desarrollo") {
      const curva = FASES.find((fase) => fase.id === id)?.curva ?? 0;
      return curva === 0 ? 0 : saldo === null ? null : (saldo * curva) / 100;
    }
    if (!fuentes.politica.saldoCalidadCertificacion)
      return saldo === 0 ? 0 : null;
    return id === "certificacion" ? saldo : 0;
  });
  return {
    horas,
    modo: motivo
      ? "pendiente"
      : disciplina === "desarrollo"
        ? "curva"
        : "calidad",
    motivo,
  };
}

function distribuirRol(
  fila: RolRow,
  fuentes: FuentesFases,
  roles: readonly RolRow[],
  rolesIto: readonly RolRow[],
): Distribucion {
  const { rol, horasAsignadas } = fila;
  if (horasAsignadas === null)
    return pendiente("Las horas asignadas del rol no están disponibles.");
  if (horasAsignadas === 0)
    return { horas: crearHorasPorFase(), modo: "sin-horas", motivo: null };
  if (rol.disciplina === "gestion") {
    const perfil = perfilGestion(fila);
    const duplicado = roles.some(
      (item) =>
        item !== fila &&
        item.rol.disciplina === "gestion" &&
        (item.horasAsignadas ?? 0) > 0 &&
        perfilGestion(item) === perfil,
    );
    return heredada(
      duplicado ? undefined : fuentes.gestion.get(perfil),
      horasAsignadas,
      "gestion",
    );
  }
  if (rol.disciplina === "ito") {
    const compartido = rolesIto.some(
      (item) => item !== fila && item.rol.nombre === rol.nombre,
    );
    const horas =
      rolesIto.length === 1
        ? sumarPorFase([...fuentes.ito.values()])
        : compartido
          ? undefined
          : fuentes.ito.get(rol.nombre);
    return heredada(horas, horasAsignadas, "ito");
  }
  return distribuirConstruccion(fila, horasAsignadas, fuentes, roles);
}

function faseMayorInversion(
  totales: FasesTotals,
  tieneRoles: boolean,
): FaseMayorInversion | null {
  if (!tieneRoles || totales.totalCosto === null) return null;
  const presupuesto = totales.totalCosto;
  let mayor: FaseMayorInversion | null = null;
  for (const { id } of FASES) {
    const costo = totales.costos[id];
    const horas = totales.horas[id];
    if (
      costo !== null &&
      horas !== null &&
      (!mayor || (costo > mayor.costo && !igualdadNumerica(costo, mayor.costo)))
    ) {
      mayor = {
        id,
        costo,
        horas,
        porcentaje: presupuesto === 0 ? 0 : (costo / presupuesto) * 100,
      };
    }
  }
  return mayor;
}

export function calcularFasesCostos(
  roles: readonly RolRow[],
  fuentes: FuentesFases,
) {
  const rolesIto = roles.filter(
    (fila) => fila.rol.disciplina === "ito" && (fila.horasAsignadas ?? 0) > 0,
  );
  const filas: RolFasesRow[] = roles.map((fila) => {
    const distribucion = distribuirRol(fila, fuentes, roles, rolesIto);
    const costos = mapearFases((id) => {
      const horas = distribucion.horas[id];
      const costo = horas === null ? null : horas * fila.rol.tarifaPen;
      return costo !== null && Number.isFinite(costo) ? costo : null;
    });
    return {
      ...distribucion,
      rol: fila.rol,
      horasAsignadas: fila.horasAsignadas,
      costos,
      totalHoras: totalFases(distribucion.horas),
      totalCosto: totalFases(costos),
    };
  });
  const horas = sumarPorFase(filas.map((fila) => fila.horas));
  const costos = sumarPorFase(filas.map((fila) => fila.costos));
  const totalHoras = filas.reduce(
    (acumulado, fila) =>
      acumulado +
      FASES.reduce((total, { id }) => total + (fila.horas[id] ?? 0), 0),
    0,
  );
  const totales: FasesTotals = {
    horas,
    costos,
    totalHoras,
    totalCosto: totalFases(costos),
  };
  const horasRoles = sumar(roles.map((fila) => fila.horasAsignadas));
  const costoRoles = sumar(roles.map((fila) => fila.costoTotal));
  const porcentajeAsignado =
    fuentes.horasResumen === null
      ? null
      : fuentes.horasResumen === 0
        ? 0
        : igualdadNumerica(totalHoras, fuentes.horasResumen)
          ? 100
          : (totalHoras / fuentes.horasResumen) * 100;
  const consistenteHoras =
    coincide(totalFases(horas), horasRoles, 1) &&
    coincide(totalFases(horas), fuentes.horasResumen, 1);
  const consistenteCosto = coincide(totales.totalCosto, costoRoles, 2);
  const pendientes = [
    ...new Set(filas.flatMap((fila) => (fila.motivo ? [fila.motivo] : []))),
  ];
  if (!fuentes.rolesValidos)
    pendientes.unshift("Confirma la distribución en Roles y Tarifa.");
  if (
    (totales.totalCosto === null || fuentes.horasResumen === null) &&
    pendientes.length === 0
  ) {
    pendientes.push(
      "Revisa las horas de Resumen y las tarifas de Roles y Tarifa.",
    );
  }
  return {
    filas,
    totales,
    mayorInversion: faseMayorInversion(totales, filas.length > 0),
    porcentajeAsignado,
    consistenteHoras,
    consistenteCosto,
    pendientes,
  };
}
