import { USE_MOCK_SERVICES } from "@/config/services";
import type {
  RiskFactor,
  RiesgosRequest,
  RiesgosResponse,
} from "@/models/Factores/Riesgos/Riesgos";
import { crearHorasRiesgo, tieneHorasRiesgo } from "@/utils/calculoRiesgos";
import { parsearDatosRiesgo } from "@/utils/riesgosSchema";

const catalogo = [
  ["retraso-terceros", "Retraso de terceros"],
  ["accesos-vpn", "Accesos VPN / conexión remota"],
  ["errores-existentes", "Errores en el sistema existente"],
  ["continuidad", "Continuidad empresarial"],
  ["cambio-go-live", "Cambio en la programación de Go Live"],
  ["enlace-comunicacion", "Fallo en el enlace de comunicación"],
  ["conflictos", "Manejo y resolución de conflictos"],
  ["corrupcion-datos", "Corrupción de datos"],
  ["revision-y-cierre", "Retraso en la revisión y cierre de sesión"],
  ["dependencia-externa", "Dependencia externa"],
  ["correo", "Fallo en el servicio de correo electrónico"],
  ["cobertura", "Cobertura de funcionalidad"],
  ["transferencia", "Transferencia de conocimientos incompleta"],
  ["sme", "No disponibilidad de SME"],
  ["enlace-servidores", "Fallo en el enlace a servidores"],
  [
    "plan-cliente",
    "Cambio repentino en el plan del cliente para los recursos asignados",
  ],
  ["proceso-empresarial", "Comprensión del proceso empresarial"],
  ["hardware-software", "HW / SW no disponible"],
  ["ambientes", "Ambientes no homologados"],
  [
    "otro-reasignacion",
    "Otro: Reasignación de recursos por otros proyectos regulatorios/críticos",
  ],
  ["otro-entrada", "Otro: entrada del usuario"],
] as const;

const comentarioExterno =
  "Contingencia por dependencia de APIs y aprobaciones de proveedor externo para integración de pasarela. Se reservan 10 horas en Desarrollo para ajustes de contrato y pruebas de integración.";

function aplicarLocal(
  request: RiesgosRequest,
  actuales: readonly RiskFactor[],
): RiesgosResponse {
  if (request.accion === "inicializar") {
    return {
      riesgos: catalogo
        .map(([id, nombre]) => {
          const esIA = id === "dependencia-externa";
          return {
            id,
            nombre,
            esIA,
            comentarios: esIA ? comentarioExterno : "",
            horas: { ...crearHorasRiesgo(), desarrollo: esIA ? 10 : 0 },
          };
        })
        .filter((riesgo) => tieneHorasRiesgo(riesgo.horas)),
    };
  }
  if (request.accion === "agregar") {
    return {
      riesgos: [
        ...actuales,
        {
          ...parsearDatosRiesgo(request.datos),
          id: crypto.randomUUID(),
          esIA: false,
        },
      ],
    };
  }
  if (!actuales.some(({ id }) => id === request.id))
    throw new Error("El riesgo ya no está disponible.");
  if (request.accion === "eliminar")
    return { riesgos: actuales.filter(({ id }) => id !== request.id) };
  const datos = parsearDatosRiesgo(request.datos);
  return {
    riesgos: actuales.map((riesgo) =>
      riesgo.id === request.id ? { ...riesgo, ...datos } : riesgo,
    ),
  };
}

const servicios: { local: typeof aplicarLocal; backend?: typeof aplicarLocal } =
  { local: aplicarLocal };
export const riesgosService = {
  aplicar: USE_MOCK_SERVICES
    ? servicios.local
    : (servicios.backend ?? servicios.local),
};
