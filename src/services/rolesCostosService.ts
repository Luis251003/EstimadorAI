import { USE_MOCK_SERVICES } from "@/config/services";
import type {
  RolesCostosRequest,
  RolesCostosResponse,
  RolPerfil,
} from "@/models/RolesCostos/RolesCostos";
import { parsearDatosRol } from "@/utils/rolesCostosSchema";

const propuestaMock = [
  {
    id: "jefe-proyecto",
    nombre: "Jefe de Proyecto",
    disciplina: "gestion",
    tarifaPen: 151.05,
    porcentaje: 100,
    esIA: true,
    comentario: "Planificación, seguimiento y coordinación del proyecto.",
  },
  {
    id: "arquitecto-software",
    nombre: "Arquitecto de Software",
    nombreCorto: "Arquitecto",
    disciplina: "desarrollo",
    tarifaPen: 166.94,
    porcentaje: 15,
    esIA: true,
    comentario:
      "Definición de arquitectura, revisión técnica y lineamientos de integración.",
  },
  {
    id: "analista-funcional",
    nombre: "Analista Funcional",
    nombreCorto: "Analista",
    disciplina: "desarrollo",
    tarifaPen: 103.35,
    porcentaje: 15,
    esIA: true,
    comentario:
      "Análisis funcional, definición de criterios de aceptación y validación del alcance con las áreas usuarias.",
  },
  {
    id: "desarrolladores-senior",
    nombre: "Desarrolladores Senior",
    nombreCorto: "Senior",
    disciplina: "desarrollo",
    tarifaPen: 115.27,
    porcentaje: 70,
    esIA: true,
    recibeFactoresEstaticos: true,
    comentario:
      "Perfil principal encargado de la construcción backend/frontend, pruebas unitarias y soporte técnico durante la certificación.",
  },
  {
    id: "tester-sr",
    nombre: "Tester Sr",
    disciplina: "calidad",
    tarifaPen: 82.68,
    porcentaje: 100,
    esIA: true,
    recibeFactoresEstaticos: true,
    comentario:
      "Diseño y ejecución de pruebas, seguimiento de defectos y apoyo durante la certificación.",
  },
  {
    id: "soporte-ito",
    nombre: "Soporte ITO",
    disciplina: "ito",
    tarifaPen: 119.25,
    porcentaje: 100,
    esIA: false,
    comentario:
      "Soporte de infraestructura y operación durante la preparación de ambientes y la puesta en marcha.",
  },
] satisfies RolPerfil[];

function aplicarLocal(
  request: RolesCostosRequest,
  actuales: readonly RolPerfil[],
): RolesCostosResponse {
  if (request.accion === "inicializar")
    return { roles: propuestaMock.map((rol) => ({ ...rol })) };
  if (request.accion === "agregar") {
    return {
      roles: [
        ...actuales,
        {
          ...parsearDatosRol(request.datos),
          id: crypto.randomUUID(),
          esIA: false,
        },
      ],
    };
  }
  const existente = actuales.find((rol) => rol.id === request.id);
  if (!existente) throw new Error("El rol ya no está disponible.");
  if (request.accion === "eliminar")
    return { roles: actuales.filter((rol) => rol.id !== request.id) };

  const datos = parsearDatosRol(request.datos);
  if (datos.disciplina !== existente.disciplina)
    throw new Error("La disciplina del rol no se puede cambiar.");
  return {
    roles: actuales.map((rol) =>
      rol.id === request.id ? { ...rol, ...datos } : rol,
    ),
  };
}

const servicios: { local: typeof aplicarLocal; backend?: typeof aplicarLocal } =
  { local: aplicarLocal };
export const rolesCostosService = {
  aplicar: USE_MOCK_SERVICES
    ? servicios.local
    : (servicios.backend ?? servicios.local),
};
