import {
  calcularDiasGestion,
  validarEstadoDiasGestion,
  tieneErroresDiasGestion,
} from "@/utils/calculoDiasGestion";
import { obtenerHorasPorRolYFase } from "@/utils/calculoFasesHoras";
import {
  calcularEstimacionFinal,
  calcularFtes,
} from "@/utils/calculoEstimacionFinal";
import { DISCIPLINAS_RESUMEN, ORDEN_COLUMNAS } from "@/config/resumen";
import { SEMANAS_POR_MES } from "@/config/cronograma";
import { FUENTES, MONEDA, SECTIONS_EXPORTABLES } from "@/config/documentoFinal";
import { ENABLED_STEPS, type StepId } from "@/config/steps";
import type { EstadoEstimacion } from "@/models/Estimacion/EstadoEstimacion";
import type {
  DocumentoFinal,
  DocumentoPerfil,
  ExportSelection,
  FasePlan,
  SeccionDocumento,
  Indicador,
} from "@/models/DocumentoFinal/DocumentoFinal";
import type { FaseId } from "@/models/FasesCostos/FasesCostos";
import type { PhaseSchedule } from "@/models/Cronograma/Cronograma";
import { calcularResumenEstimacion } from "@/utils/calculoResumen";
import {
  calcularFilasCronograma,
  calcularSemanas,
  semanasActivas,
} from "@/utils/cronograma";
import { porFase, type PorFase } from "@/utils/porFase";
import {
  formatPEN,
  formatearDecimal,
  formatearHoras,
} from "@/utils/formatosEstimacion";
import { formatearFtes } from "@/utils/cronogramaFormatos";
import { construirTextoSupuestos } from "@/services/exportacion/supuestos";

export function formatearFechaDocumento(fecha: Date): string {
  const meses = [
    "Ene",
    "Feb",
    "Mar",
    "Abr",
    "May",
    "Jun",
    "Jul",
    "Ago",
    "Sep",
    "Oct",
    "Nov",
    "Dic",
  ];
  return `${fecha.getDate()} ${meses[fecha.getMonth()]} ${fecha.getFullYear()}`;
}

export function nombreArchivoPropuesta(
  titulo: string,
  extension: "pdf" | "xlsx" | "docx",
  fecha: string,
) {
  const nombre = titulo
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 120);
  return `Estimacion_${nombre || "estimacion"}_${fecha}.${extension}`;
}

export function duracionFaseDocumento(
  dias: number,
  semanas: readonly number[],
) {
  const rango = semanas.length > 1 ? `–S${semanas.at(-1)}` : "";
  return `${dias} d` + (semanas.length ? ` (S${semanas[0]}${rango})` : "");
}

export function seleccionarSecciones(seleccion: ExportSelection) {
  return SECTIONS_EXPORTABLES.filter((s) => seleccion[s.id]).map((s) => s.id);
}

export const semanasPlazo = calcularSemanas;
export const semanasCronograma = (fase: PhaseSchedule) =>
  semanasActivas(fase, fase.ultima ?? 0);
export const costoRol = (horas: number | null, tarifa: number) =>
  (horas ?? 0) * tarifa;
export const porcentajeDisciplina = (horas: number, total: number) =>
  total ? (horas / total) * 100 : 0;
export const presupuestoTotal = (roles: readonly DocumentoPerfil[]) =>
  roles.reduce((s, p) => s + p.costoPen, 0);

interface Distribucion extends DocumentoPerfil {
  porFase: PorFase<number>;
}
export const horasFase = (roles: readonly Distribucion[], id: FaseId) =>
  roles.reduce((s, p) => s + p.porFase[id], 0);
export const costoFase = (roles: readonly Distribucion[], id: FaseId) =>
  roles.reduce((s, p) => s + costoRol(p.porFase[id], p.tarifaPen), 0);

export function picoFTEs(
  fases: readonly Pick<FasePlan, "dias" | "horas">[],
  jornada: number,
) {
  const valores = fases
    .filter((f) => f.dias > 0 && jornada > 0)
    .map((f) => calcularFtes(f.horas, f.dias, jornada));
  return valores.length ? Math.max(...valores) : null;
}

function seccionesDocumento(
  seleccion: ExportSelection,
  perfiles: DocumentoPerfil[],
  fases: FasePlan[],
  horas: number,
  presupuesto: number,
  supuestos: string[],
  observaciones: string,
) {
  const secciones: SeccionDocumento[] = [];
  for (const { id, titulo } of SECTIONS_EXPORTABLES) {
    if (!seleccion[id]) continue;
    const seccion: SeccionDocumento = {
      id,
      titulo: `${secciones.length + 1}. ${titulo}`,
      texto: id === "supuestos" ? supuestos : [],
    };
    if (id === "perfiles")
      seccion.tabla = {
        columnas: ["Perfil", "Tarifa/h", "Horas", "Costo PEN"],
        filas: perfiles.map((p) => ({
          atenuada: p.horas === 0,
          valores: [
            p.rol.nombre + (p.rol.esIA ? " (IA)" : ""),
            formatPEN(p.tarifaPen),
            formatearHoras(p.horas),
            formatPEN(p.costoPen),
          ],
        })),
        pie: [
          "TOTAL PRESUPUESTO",
          "—",
          formatearHoras(horas),
          formatPEN(presupuesto),
        ],
      };
    if (id === "cronograma")
      seccion.tabla = {
        columnas: ["Fase", "Duración", "Horas", "Costo PEN"],
        filas: fases.map((f) => ({
          atenuada: false,
          valores: [
            f.nombre,
            f.duracion,
            formatearHoras(f.horas),
            formatPEN(f.costoPen),
          ],
        })),
      };
    secciones.push(seccion);
  }
  if (observaciones)
    secciones.push({
      id: "observaciones",
      titulo: `${secciones.length + 1}. OBSERVACIONES PARA EL CLIENTE`,
      texto: [observaciones],
    });
  return secciones;
}

export function construirDocumentoFinal(
  e: EstadoEstimacion,
  observaciones = e.documentoObservaciones,
  fecha = new Date(),
  seleccion = e.documentoSeleccion,
): DocumentoFinal {
  const resumen = calcularResumenEstimacion(e);
  const origen = obtenerHorasPorRolYFase(e);
  const gestion = calcularDiasGestion(origen, e.diasGestion);
  const final = calcularEstimacionFinal(
    origen,
    gestion,
    e.diasGestion.horasPorJornada,
  );
  const jornada = final.jornada;
  const gestores = origen.filter((p) => p.rol.disciplina === "gestion");
  const gestionFase = porFase(
    (id) =>
      gestion.filasGestion.find((f) => f.faseId === id)?.horasGestion ?? 0,
  );
  // El cronograma aporta los intervalos. Para el presupuesto usamos la matriz continua anterior al redondeo.
  const perfiles: Distribucion[] = origen.map(
    ({ rol, horasRol, horas: matriz }) => {
      const esGestion = rol.disciplina === "gestion";
      const proporcion = gestores.length === 1 ? 1 : rol.porcentaje / 100;
      const horas = esGestion
        ? gestion.totalHorasGestion * proporcion
        : (horasRol ?? 0);
      const porFaseRol = esGestion
        ? porFase((id) => gestionFase[id] * proporcion)
        : matriz;
      return {
        rol,
        horas,
        tarifaPen: rol.tarifaPen,
        costoPen: costoRol(horas, rol.tarifaPen),
        porFase: porFaseRol,
      };
    },
  );
  const esfuerzoTotal = perfiles.reduce((s, p) => s + p.horas, 0);
  const presupuesto = presupuestoTotal(perfiles);
  const disciplinas = ORDEN_COLUMNAS.map((id) => {
    const horas = perfiles
      .filter((p) => p.rol.disciplina === id)
      .reduce((s, p) => s + p.horas, 0);
    return {
      id,
      nombre: DISCIPLINAS_RESUMEN[id].nombre,
      horas,
      porcentaje: porcentajeDisciplina(horas, esfuerzoTotal),
    };
  });
  const fases = calcularFilasCronograma(e.cronograma, final).map((f) => {
    const semanas = semanasCronograma(f);
    return {
      id: f.id,
      nombre: f.nombre,
      dias: f.dias,
      color: f.color,
      textoClaro: f.id === "desarrollo" || f.id === "certificacion",
      semanasActivas: semanas,
      duracion: duracionFaseDocumento(f.dias, semanas),
      horas: horasFase(perfiles, f.id),
      costoPen: costoFase(perfiles, f.id),
    };
  });
  const ultima = Math.max(0, ...fases.map((f) => f.semanasActivas.at(-1) ?? 0));
  const meses = Array.from(
    { length: Math.ceil(ultima / SEMANAS_POR_MES) },
    (_, i) =>
      Array.from(
        { length: SEMANAS_POR_MES },
        (_, j) => i * SEMANAS_POR_MES + j + 1,
      ),
  );
  const dias = gestion.totalDias;
  const semanas = semanasPlazo(dias);
  const pico = picoFTEs(fases, jornada);
  const fuentes = FUENTES.filter((id) =>
    id === "gestion"
      ? gestores.length && jornada > 0
      : resumen.filas.some((f) => f.id === id && f.total != null),
  ).length;
  const indicadores: Indicador[] = [
    {
      etiqueta: "Esfuerzo Total",
      valor: formatearHoras(esfuerzoTotal),
      detalle: `${fuentes} fuentes consolidadas`,
    },
    { etiqueta: "Presupuesto Total (PEN)", valor: formatPEN(presupuesto) },
    {
      etiqueta: "Plazo Estimado",
      valor: formatearDecimal(semanas, " semanas"),
      detalle: formatearDecimal(dias, " días hábiles"),
    },
    {
      etiqueta: "Equipo Asignado",
      valor: `${perfiles.length} ${perfiles.length === 1 ? "perfil" : "perfiles"}`,
      detalle: `Pico máximo: ${pico === null ? "—" : formatearFtes(pico)}`,
    },
  ];
  const diferenciaHoras =
    esfuerzoTotal - fases.reduce((s, f) => s + f.horas, 0);
  const pendientes = new Set<StepId>();
  if (resumen.totales.total === null) pendientes.add("resumen");
  if (
    !perfiles.length ||
    perfiles.some((p) => !Number.isFinite(p.tarifaPen) || p.tarifaPen <= 0) ||
    disciplinas.some(
      (d) => (resumen.totales.horas[d.id] ?? 0) > 0 && !d.horas,
    ) ||
    (gestion.totalHorasGestion > 0 && !gestores.length)
  )
    pendientes.add("roles-costos");
  if (tieneErroresDiasGestion(validarEstadoDiasGestion(e.diasGestion)))
    pendientes.add("dias-gestion");
  if (Math.abs(diferenciaHoras) > 1e-7 || origen.some((p) => !p.valida))
    pendientes.add("fases-costos");
  const bloqueos = ENABLED_STEPS.filter(
    (s) =>
      s.id !== "documento-final" &&
      (e.estadosEtapas[s.id] === "desactualizada" || pendientes.has(s.id)),
  );
  const supuestos = construirTextoSupuestos(e);
  const fechaEmision = formatearFechaDocumento(fecha);
  const fechaISO = [fecha.getFullYear(), fecha.getMonth() + 1, fecha.getDate()]
    .map((n) => String(n).padStart(2, "0"))
    .join("-");
  return {
    fechaISO,
    meses,
    indicadores,
    bloqueos,
    diferenciaHoras,
    cabecera: {
      titulo: e.analisis.nombre.trim() || "Estimación sin nombre",
      fechaEmision,
      moneda: MONEDA,
      jornadaHorasPorDia: jornada,
    },
    meta: `Fecha: ${fechaEmision} · Moneda: ${MONEDA} · Jornada: ${jornada} h/día`,
    kpis: {
      esfuerzoTotal,
      fuentesConsolidadas: fuentes,
      presupuestoTotal: presupuesto,
      horizonteSemanas: semanas,
      duracionDias: dias,
      perfilesActivos: perfiles.length,
      picoFtes: pico,
      fasePico:
        fases.find(
          (f) => f.dias > 0 && calcularFtes(f.horas, f.dias, jornada) === pico,
        )?.nombre ?? null,
    },
    disciplinas,
    perfiles,
    fases,
    supuestos,
    observaciones: observaciones.trim(),
    secciones: seccionesDocumento(
      seleccion,
      perfiles,
      fases,
      esfuerzoTotal,
      presupuesto,
      supuestos,
      observaciones.trim(),
    ),
    totalHorasPerfiles: esfuerzoTotal,
    totalCostoPerfiles: presupuesto,
  };
}
