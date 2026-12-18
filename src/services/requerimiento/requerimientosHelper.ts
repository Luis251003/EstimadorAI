import type {
  Requerimiento,
} from "@/models/Requerimientos/Requerimiento";
import type { RequerimientoResponseDTO } from "@/models/Requerimientos/RequerimientoResponseDTO";
import { calcularMedidas } from "@/utils/calculoRequerimientos";

export function aRequerimiento(
  dto: RequerimientoResponseDTO,
  estimacionId: string,
): Requerimiento {
  const { complejidadCodigo, complejidadRequerimiento, usabilidad, necesidadId } =
    dto;

  const necesidadInvalida =
    necesidadId !== null &&
    (typeof necesidadId !== "string" || !necesidadId.trim());
  if (
    !complejidadCodigo ||
    !complejidadRequerimiento ||
    usabilidad == null ||
    necesidadInvalida
  )
    throw new Error(
      `El requerimiento ${dto.codigo} llegó incompleto (complejidad, usabilidad o asociación de necesidad inválida).`,
    );

  return {
    id: estimacionId + ":" + dto.codigo,
    codigo: dto.codigo,
    nombre: dto.nombre,
    descripcion: dto.descripcion,
    complejidadCodigo,
    complejidadRequerimiento,
    usabilidad,
    necesidadId,
    plataforma: dto.plataforma,
    comentario: null,
    origen: "IA",
    ...calcularMedidas(
      { complejidadCodigo, complejidadRequerimiento, usabilidad },
      dto.lenguaje,
    ),
  };
}