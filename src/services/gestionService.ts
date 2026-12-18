import {
  ASIGNACION_PROPUESTA_GESTION,
  ETAPAS_GESTION,
  PERFILES_GESTION,
} from "@/config/gestion";
import { USE_MOCK_SERVICES } from "@/config/services";
import type {
  GestionRequest,
  GestionResponse,
  RolGestion,
} from "@/models/Factores/Gestion";
import { parsearRolesGestion } from "@/utils/gestionSchema";
import { calcularGestion } from "@/utils/calculoGestion";
import { formatearDecimal } from "@/utils/formatosEstimacion";

function proponerGestion(): GestionResponse {
  const asignaciones = ETAPAS_GESTION.map(({ nombre, dias }, indice) => {
    const porcentaje = ASIGNACION_PROPUESTA_GESTION[indice] ?? 0;
    const horasDiarias = calcularGestion([{ dias: 1, porcentaje }]).horas;
    // TODO: confirmar la redacción de los comentarios simulados con el agente de Gestión.
    const comentario = `Se asigna una dedicación del ${formatearDecimal(porcentaje, "%")} (${formatearDecimal(horasDiarias, " horas diarias")}) durante los ${dias} días de ${nombre}.`;
    return { etapa: nombre, dias, porcentaje, comentario };
  });
  return {
    roles: [
      { perfil: PERFILES_GESTION[0], alcance: "", origen: "IA", asignaciones },
    ],
  };
}

function aplicarGestionLocal(
  request: GestionRequest,
  roles: readonly RolGestion[],
): GestionResponse {
  if (request.accion === "inicializar") return proponerGestion();
  if (request.accion === "agregar") {
    const comentario = request.comentario.trim();
    const nuevo: RolGestion = {
      perfil: request.perfil,
      alcance: request.alcance.trim(),
      origen: "Manual",
      asignaciones: ETAPAS_GESTION.map(({ nombre, dias }) => ({
        etapa: nombre,
        dias,
        porcentaje: request.porcentajes[nombre],
        comentario,
      })),
    };
    return { roles: parsearRolesGestion([...roles, nuevo]) };
  }
  const rol = roles.find((item) => item.perfil === request.perfil);
  // TODO: confirmar el texto de error para una asignación eliminada previamente.
  if (!rol?.asignaciones.some((fila) => fila.etapa === request.etapa))
    throw new Error("La asignación ya no está disponible.");
  const asignaciones =
    request.accion === "editar"
      ? rol.asignaciones.map((fila) =>
          fila.etapa === request.etapa
            ? { ...request.datos, etapa: fila.etapa }
            : fila,
        )
      : rol.asignaciones.filter((fila) => fila.etapa !== request.etapa);
  return {
    roles: parsearRolesGestion(
      roles.flatMap((item) =>
        item !== rol
          ? [item]
          : asignaciones.length
            ? [{ ...rol, asignaciones }]
            : [],
      ),
    ),
  };
}

// TODO: conectar el servicio de Gestión cuando exista el backend.
const servicios: {
  local: typeof aplicarGestionLocal;
  backend?: typeof aplicarGestionLocal;
} = {
  local: aplicarGestionLocal,
};

export const gestionService = {
  aplicar: USE_MOCK_SERVICES
    ? servicios.local
    : (servicios.backend ?? servicios.local),
};
