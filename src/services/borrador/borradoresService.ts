import { isRecord } from "@/utils/isRecord";
import type { Borrador } from "@/models/Borradores/Borrador";
import type {
  GuardarBorradorRequest,
  ListarBorradoresRequest,
} from "@/models/Borradores/BorradorRequest";
import type {
  IncidenciaBorrador,
  GuardarBorradorResponse,
  ListarBorradoresResponse,
} from "@/models/Borradores/BorradorResponse";
import {
  leerRegistrosLocales,
  parsearBorrador,
  ErrorSeccionBorrador,
  parsearEstadoEstimacion,
} from "@/utils/borradoresSchema";

const CLAVE_BORRADORES = "estimador.borradores.v1";
const LATENCIA_MS = 700;

function comprobarCancelacion(signal?: AbortSignal): void {
  if (signal?.aborted)
    throw new DOMException("La operación fue cancelada.", "AbortError");
}

function esperar(signal?: AbortSignal): Promise<void> {
  comprobarCancelacion(signal);
  return new Promise((resolve, reject) => {
    const cancelar = (): void => {
      clearTimeout(temporizador);
      signal?.removeEventListener("abort", cancelar);
      reject(new DOMException("La operación fue cancelada.", "AbortError"));
    };
    const temporizador = setTimeout(() => {
      signal?.removeEventListener("abort", cancelar);
      resolve();
    }, LATENCIA_MS);
    signal?.addEventListener("abort", cancelar, { once: true });
  });
}

function leerOriginales(): unknown[] {
  let almacenado: string | null;
  try {
    almacenado = localStorage.getItem(CLAVE_BORRADORES);
  } catch {
    throw new Error(
      "El navegador no permite leer los borradores. Revisa el acceso al almacenamiento local.",
    );
  }
  if (almacenado === null) return [];
  try {
    const datos: unknown = JSON.parse(almacenado);
    return leerRegistrosLocales(datos);
  } catch {
    throw new Error(
      "Los borradores guardados están dañados o tienen un formato incompatible. No se modificaron los datos almacenados.",
    );
  }
}

function idsRegistro(registro: unknown): string[] {
  if (!isRecord(registro)) return [];
  const interno = isRecord(registro.estimacion)
    ? registro.estimacion.id
    : undefined;
  return [
    ...new Set(
      [registro.id, interno].filter(
        (id): id is string => typeof id === "string",
      ),
    ),
  ];
}

function motivoIncompatibilidad(registro: unknown, error: unknown): string {
  if (!isRecord(registro) || !isRecord(registro.estimacion))
    return "Faltan datos válidos de la estimación.";
  const datos = registro.estimacion;
  if (datos.analisis == null) return "Faltan los datos de Análisis.";
  if (datos.etapaActual == null) return "Falta la etapa guardada.";
  if (datos.estadosEtapas == null && datos.etapasCompletadas == null)
    return "Falta el avance de las etapas.";
  if (error instanceof ErrorSeccionBorrador) {
    return `Datos incompatibles con la versión actual en ${error.seccion}.`;
  }
  return "Formato incompatible con la versión actual.";
}

// Un registro incompatible puede carecer de id o compartirlo. La posición solo
// identifica una fila dentro de la misma lectura, antes de ordenar o buscar.
const referencias = new WeakMap<
  IncidenciaBorrador,
  { originales: unknown[]; indice: number }
>();

// Al escribir otro borrador se conservan los registros originales, incluso los que no podemos abrir.
function leerBorradores() {
  const originales = leerOriginales();
  const conteo = new Map<string, number>();
  for (const registro of originales) {
    for (const id of idsRegistro(registro))
      conteo.set(id, (conteo.get(id) ?? 0) + 1);
  }
  const validos = new Map<string, Borrador>();
  const incidencias: IncidenciaBorrador[] = [];
  originales.forEach((registro, indice) => {
    const nombre =
      isRecord(registro) &&
      typeof registro.nombre === "string" &&
      registro.nombre.trim()
        ? registro.nombre
        : "Borrador " + (indice + 1);
    function avisar(motivo: string) {
      const fecha = isRecord(registro) ? registro.actualizadoEn : undefined;
      const actualizadoEn =
        typeof fecha === "string" && Number.isFinite(Date.parse(fecha))
          ? fecha
          : undefined;
      const incidencia = { nombre, motivo, actualizadoEn };
      referencias.set(incidencia, { originales, indice });
      incidencias.push(incidencia);
    }
    if (idsRegistro(registro).some((id) => (conteo.get(id) ?? 0) > 1)) {
      avisar(
        "Identificador duplicado. No se puede abrir este borrador de forma segura.",
      );
      return;
    }
    try {
      const borrador = parsearBorrador(registro);
      validos.set(borrador.id, borrador);
    } catch (error) {
      avisar(motivoIncompatibilidad(registro, error));
    }
  });
  return { originales, validos, incidencias, conteo };
}

function escribirBorradores(
  borradores: unknown[],
  accion: "guardar" | "eliminar",
): void {
  try {
    if (borradores.length === 0) localStorage.removeItem(CLAVE_BORRADORES);
    else
      localStorage.setItem(
        CLAVE_BORRADORES,
        JSON.stringify({ version: 1, borradores }),
      );
  } catch (error: unknown) {
    if (
      accion === "guardar" &&
      error instanceof Error &&
      (error.name === "QuotaExceededError" ||
        error.name === "NS_ERROR_DOM_QUOTA_REACHED")
    ) {
      throw new Error(
        "No hay espacio suficiente en el navegador para guardar el borrador. Libera espacio y vuelve a intentarlo.",
      );
    }
    throw new Error(
      "No se pudo " +
        accion +
        " el borrador en este navegador. Revisa el acceso al almacenamiento local.",
    );
  }
}

function guardarEnAlmacenamiento(
  estimacion: Borrador["estimacion"],
): GuardarBorradorResponse {
  const { originales, conteo, validos } = leerBorradores();
  if (conteo.has(estimacion.id) && !validos.has(estimacion.id)) {
    throw new Error(
      "El borrador original está protegido porque no se pudo leer. Se conservó sin cambios.",
    );
  }
  const borrador: Borrador = {
    id: estimacion.id,
    nombre: estimacion.analisis.nombre.trim() || "Estimación sin nombre",
    actualizadoEn: new Date().toISOString(),
    estimacion,
  };
  escribirBorradores(
    [
      borrador,
      ...originales.filter(
        (item) => !isRecord(item) || item.id !== borrador.id,
      ),
    ],
    "guardar",
  );
  return { borrador };
}

export const borradoresService = {
  async listar(
    request: ListarBorradoresRequest = {},
    signal?: AbortSignal,
  ): Promise<ListarBorradoresResponse> {
    await esperar(signal);
    comprobarCancelacion(signal);
    const consulta = request.consulta?.trim().toLocaleLowerCase("es") ?? "";
    const { validos, incidencias } = leerBorradores();
    const coincide = ({ nombre }: { nombre: string }) =>
      nombre.toLocaleLowerCase("es").includes(consulta);
    const borradores = [...validos.values()]
      .filter(coincide)
      .sort(
        (uno, otro) =>
          Date.parse(otro.actualizadoEn) - Date.parse(uno.actualizadoEn),
      );
    return { borradores, incidencias: incidencias.filter(coincide) };
  },
  async guardar(
    request: GuardarBorradorRequest,
    signal?: AbortSignal,
  ): Promise<GuardarBorradorResponse> {
    // Captura el contenido al invocar, aunque el usuario siga editando durante la espera.
    const estimacion = parsearEstadoEstimacion(request.estimacion);
    await esperar(signal);
    comprobarCancelacion(signal);
    return guardarEnAlmacenamiento(estimacion);
  },
  autoguardar({ estimacion }: GuardarBorradorRequest): void {
    guardarEnAlmacenamiento(parsearEstadoEstimacion(estimacion));
  },
  eliminarIncompatible(incidencia: IncidenciaBorrador): void {
    const referencia = referencias.get(incidencia);
    const actuales = leerOriginales();
    if (
      !referencia ||
      JSON.stringify(actuales) !== JSON.stringify(referencia.originales)
    ) {
      throw new Error(
        "La lista de borradores cambió. Vuelve a abrirla y selecciona el borrador de nuevo.",
      );
    }
    escribirBorradores(
      actuales.filter((_, indice) => indice !== referencia.indice),
      "eliminar",
    );
    referencias.delete(incidencia);
  },
  eliminar(id: string): void {
    const { originales, validos } = leerBorradores();
    if (!validos.has(id)) return;
    escribirBorradores(
      originales.filter((item) => !isRecord(item) || item.id !== id),
      "eliminar",
    );
  },
};
