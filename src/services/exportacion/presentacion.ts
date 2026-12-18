import type { DocumentoFinal } from "@/models/DocumentoFinal/DocumentoFinal";
import { PALETA } from "@/config/documentoFinal";
import {
  formatearHoras,
  formatearPorcentajeRol,
} from "@/utils/formatosEstimacion";

export function tarjetasDocumento(modelo: DocumentoFinal) {
  return [
    modelo.indicadores,
    modelo.disciplinas.map((d) => ({
      etiqueta: d.nombre,
      valor: formatearHoras(d.horas),
      detalle: formatearPorcentajeRol(d.porcentaje, true),
    })),
  ];
}

// En A4 los planes extensos continúan en bloques de cuatro meses completos.
export function tramosGantt(modelo: DocumentoFinal) {
  const tramos = [];
  for (let i = 0; i < modelo.meses.length; i += 4) {
    const grupo = modelo.meses.slice(i, i + 4);
    const semanas = grupo.flat();
    tramos.push({
      meses: grupo.map((_, j) => "M" + (i + j + 1)),
      semanas,
      filas: modelo.fases.map((f) => ({
        id: f.id,
        color: PALETA.fases[f.id],
        tinta: f.textoClaro ? PALETA.superficie : PALETA.texto,
        valores: semanas.map((n) =>
          f.semanasActivas.includes(n) ? String(n) : "",
        ),
      })),
    });
  }
  return tramos;
}
