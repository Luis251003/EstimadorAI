/** Mitad hacia arriba, con corrección del error binario alrededor del punto medio. */
export function redondearHalfUp(valor: number, decimales: number): number {
  if (!Number.isFinite(valor)) return valor;
  const escala = 10 ** decimales;
  const corregido = valor + Number.EPSILON * Math.max(1, Math.abs(valor));
  const escalado = corregido * escala;
  if (!Number.isFinite(escalado)) return valor;
  const resultado = Math.round(escalado) / escala;
  return Object.is(resultado, -0) ? 0 : resultado;
}

export function redondear1Decimal(valor: number): number {
  return redondearHalfUp(valor, 1);
}
