import type { Complejidad, Usabilidad } from "./Requerimiento";

export interface RequerimientoResponseDTO {
    codigo:string;
    nombre: string;
    descripcion: string;
    complejidadCodigo: Complejidad;
    complejidadRequerimiento: Complejidad;
    usabilidad: Usabilidad;
    necesidadId: string | null;
    lenguaje: string;
    plataforma: string;
}