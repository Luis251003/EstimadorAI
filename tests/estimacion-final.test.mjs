import assert from "node:assert/strict";
import { after, test } from "node:test";
import { crearServidorPruebas } from "./helpers.mjs";

const { server, cargar } = await crearServidorPruebas();
after(() => server.close());
const {
  crearEstimacionVacia,
  confirmarFasesCostos,
  confirmarDiasGestion,
  confirmarEstimacionFinal,
  confirmarCronograma,
  puedeAccederEtapa,
  actualizarDiasGestionEnEstimacion,
} = await cargar("utils/estimacionState");
const { calcularEstimacionFinal } = await cargar(
  "utils/calculoEstimacionFinal",
);
const { obtenerHorasPorRolYFase } = await cargar("utils/calculoFasesHoras");
const { calcularDiasGestion } = await cargar("utils/calculoDiasGestion");
const { calcularResumenEstimacion } = await cargar("utils/calculoResumen");
const { rolesCostosService } = await cargar("services/rolesCostosService");
const { parsearEstadoEstimacion } = await cargar("utils/borradoresSchema");
const { formatearFtes } = await cargar("utils/cronogramaFormatos");
const { formatPEN } = await cargar("utils/formatosEstimacion");
const { FASES } = await cargar("config/fasesCostos");
const { getPhaseBadge } = await cargar("config/steps");

function ejemplo() {
  const e = crearEstimacionVacia();
  e.rolesCostos = rolesCostosService.aplicar(
    { accion: "inicializar" },
    [],
  ).roles;
  e.riesgos = [
    {
      id: "saldo",
      nombre: "Saldo",
      esIA: false,
      comentarios: "",
      horas: { desarrollo: 560.3, calidad: 246.8, gestion: 0, ito: 0 },
    },
  ];
  for (const [id, Desarrollo, Calidad] of [
    ["cab", 8, 1],
    ["pir-transfer", 47, 40],
  ]) {
    e.estaticos.categorias.push({ id, nombre: id, base: true });
    e.estaticos.factores.push({
      id,
      categoriaId: id,
      nombre: id,
      comentario: "",
      origen: "Manual",
      horas: { Desarrollo, Calidad },
    });
  }
  return e;
}

function duracion(
  dias = [10, 5, 11, 8, 2, 10],
  horas = [40, 20, 44, 16, 16, 20],
) {
  const resumenFases = FASES.map(({ id }, i) => ({
    faseId: id,
    dias: dias[i],
  }));
  return {
    resumenFases,
    totalDias: dias.reduce((a, b) => a + b, 0),
    filasGestion: resumenFases.map((f, i) => ({
      ...f,
      horasGestion: horas[i],
    })),
    totalHorasGestion: horas.reduce((a, b) => a + b, 0),
  };
}
const consolidar = (e, jornada = 8, gestion = duracion()) =>
  calcularEstimacionFinal(obtenerHorasPorRolYFase(e), gestion, jornada);
const celdas = (fila) => FASES.map(({ id }) => fila.celdas[id]);
const ftes = (fila) => celdas(fila).map((c) => formatearFtes(c.fte, false));
const valores = (datos, campo) => FASES.map(({ id }) => datos[id][campo]);

function comprobarSumas(r) {
  for (const campo of ["decimas", "centavos"]) {
    for (const fila of r.filas) {
      const numeros = valores(fila.celdas, campo);
      assert.ok(numeros.every((n) => Number.isInteger(n) && n >= 0));
      assert.equal(
        numeros.reduce((a, b) => a + b, 0),
        fila.total[campo],
      );
    }
    assert.equal(
      valores(r.porFase, campo).reduce((a, b) => a + b, 0),
      r.total[campo],
    );
  }
}

test("referencia de seis fases en décimas y centavos, sin modificar el estado de origen", () => {
  const e = ejemplo();
  const copia = structuredClone(e);
  const r = consolidar(e);
  assert.deepEqual(e, copia);
  assert.equal(r.duracion, 46);
  assert.equal(r.porcentajeAsignado, 100);
  assert.deepEqual(
    r.filas.map((f) => f.total.decimas),
    [1560, 923, 923, 4307, 2878, 0],
  );
  assert.deepEqual(
    valores(r.filas[1].celdas, "decimas"),
    [0, 249, 535, 139, 0, 0],
  );
  assert.deepEqual(
    valores(r.filas[3].celdas, "decimas"),
    [0, 1014, 2179, 564, 80, 470],
  );
  assert.deepEqual(
    valores(r.filas[4].celdas, "decimas"),
    [0, 0, 0, 2468, 10, 400],
  );
  assert.deepEqual(
    valores(r.porFase, "decimas"),
    [400, 1712, 3689, 3470, 250, 1070],
  );
  assert.deepEqual(
    r.filas.map((f) => f.total.centavos),
    [2356380, 1540856, 953921, 4964679, 2379530, 0],
  );
  assert.deepEqual(r.total, { decimas: 10591, centavos: 12195366 });
  assert.equal(formatPEN(r.total.centavos / 100), "S/ 121,953.66");
  comprobarSumas(r);
});

test("FTE por perfil, máximo global, empates, jornada y días en cero", () => {
  const e = ejemplo();
  const { filas } = consolidar(e);
  assert.deepEqual(ftes(filas[0]), [
    "0.50",
    "0.50",
    "0.50",
    "0.25",
    "1.00",
    "0.25",
  ]);
  assert.deepEqual(ftes(filas[3]), [
    "0.00",
    "2.54",
    "2.48",
    "0.88",
    "0.50",
    "0.59",
  ]);
  assert.deepEqual(ftes(filas[4]), [
    "0.00",
    "0.00",
    "0.00",
    "3.86",
    "0.06",
    "0.50",
  ]);
  assert.deepEqual(
    filas.flatMap(celdas).filter((c) => c.maximo),
    [filas[4].celdas.certificacion],
  );
  assert.ok(
    consolidar(e, 0)
      .filas.flatMap(celdas)
      .every((c) => c.fte === 0 && !c.maximo),
  );
  assert.ok(
    consolidar(e, 8, duracion([0, 0, 0, 0, 0, 0]))
      .filas.flatMap(celdas)
      .every((c) => !c.fte && !c.maximo),
  );
  const solo = crearEstimacionVacia();
  solo.rolesCostos = e.rolesCostos.slice(0, 1);
  const r = consolidar(
    solo,
    8,
    duracion([10, 5, 11, 8, 2, 10], [40, 20, 0, 0, 0, 0]),
  );
  assert.equal(r.filas.flatMap(celdas).filter((c) => c.maximo).length, 2);
});

test("el mayor porcentaje recibe CAB y PIR, se desempata por orden y las tarifas son reactivas", () => {
  const e = ejemplo();
  const inicial = consolidar(e);
  e.rolesCostos[1].tarifaPen += 1;
  const otra = consolidar(e);
  assert.equal(otra.total.centavos - inicial.total.centavos, 9230);
  assert.equal(otra.total.decimas, inicial.total.decimas);
  [40, 40, 20].forEach((p, i) => {
    e.rolesCostos[i + 1].porcentaje = p;
  });
  const resultado = consolidar(e);
  assert.equal(resultado.filas[1].celdas.cab.decimas, 80);
  assert.equal(resultado.filas[1].celdas.pir.decimas, 470);
  assert.equal(resultado.filas[2].celdas.cab.decimas, 0);
  assert.equal(resultado.filas[3].celdas.pir.decimas, 0);
  comprobarSumas(resultado);
});

test("ITO proporcional, gestión compartida y jornada editable sin alterar Resumen", () => {
  const e = ejemplo();
  e.rolesCostos[0].porcentaje = 60;
  e.rolesCostos.push({ ...e.rolesCostos[0], id: "otro", porcentaje: 40 });
  e.soporteIto.push({
    id: "soporte",
    especialidad: "Soporte",
    comentario: "",
    esIA: false,
    horas: Object.fromEntries(
      FASES.map(({ id }, i) => [id, [0, 0, 2, 2, 4, 0][i]]),
    ),
  });
  const r = consolidar(e);
  assert.deepEqual(
    valores(r.filas.at(-1).celdas, "decimas"),
    [0, 0, 20, 20, 40, 0],
  );
  assert.deepEqual(
    r.filas.slice(0, 2).map((f) => f.total.decimas),
    [936, 624],
  );
  comprobarSumas(r);
  const anterior = calcularResumenEstimacion(e);
  const origen = obtenerHorasPorRolYFase(e);
  const a = calcularEstimacionFinal(
    origen,
    calcularDiasGestion(origen, e.diasGestion),
    8,
  );
  e.diasGestion.horasPorJornada = 7;
  const b = calcularEstimacionFinal(
    origen,
    calcularDiasGestion(origen, e.diasGestion),
    7,
  );
  assert.notEqual(a.duracion, b.duracion);
  assert.notEqual(a.total.centavos, b.total.centavos);
  assert.notDeepEqual(a.filas.map(ftes), b.filas.map(ftes));
  for (const fila of b.filas) {
    for (const fase of b.fases) {
      const celda = fila.celdas[fase.id];
      assert.equal(
        celda.fte,
        fase.dias ? celda.decimas / 10 / (fase.dias * 7) : 0,
      );
    }
  }
  assert.deepEqual(calcularResumenEstimacion(e), anterior);
});

test("la migración limita el avance a Estimación Final, conserva las fechas y la confirmación desbloquea Cronograma", () => {
  assert.equal(
    getPhaseBadge("estimacion-final"),
    "Fase 8 de 10 · Planificación y entrega",
  );
  const e = confirmarDiasGestion(confirmarFasesCostos(ejemplo()));
  assert.equal(e.etapaActual, "estimacion-final");
  assert.equal(puedeAccederEtapa(e, "cronograma"), false);
  assert.throws(() => confirmarCronograma(e), /Estimación Final/);
  delete e.estadosEtapas["estimacion-final"];
  e.etapaActual = "documento-final";
  e.estadosEtapas.cronograma = e.estadosEtapas["documento-final"] =
    "completada";
  e.documentoFinalizado = true;
  const nuevo = parsearEstadoEstimacion(e);
  assert.equal(nuevo.etapaActual, "estimacion-final");
  assert.deepEqual(nuevo.cronograma, e.cronograma);
  assert.equal(nuevo.documentoFinalizado, false);
  for (const id of ["cronograma", "documento-final"]) {
    assert.equal(nuevo.estadosEtapas[id], "bloqueada");
    assert.ok(!puedeAccederEtapa(nuevo, id));
  }
  const confirmado = parsearEstadoEstimacion(confirmarEstimacionFinal(nuevo));
  assert.equal(confirmado.etapaActual, "cronograma");
  assert.ok(puedeAccederEtapa(confirmado, "cronograma"));
  const editado = actualizarDiasGestionEnEstimacion(confirmado, {
    ...confirmado.diasGestion,
    horasPorJornada: 7,
  });
  assert.ok(!puedeAccederEtapa(editado, "estimacion-final"));
  assert.ok(!puedeAccederEtapa(editado, "cronograma"));
});

test("la matriz de seis columnas reserva las estáticas y conserva el saldo sin sobrescribir el borrador", () => {
  const e = ejemplo();
  const rol = e.rolesCostos[3];
  const matriz = {
    planificacion: 0,
    analisis: 10,
    desarrollo: 30,
    certificacion: 10,
    cab: 25,
    pir: 25,
  };
  e.matrizDistribucionFases = { [rol.id]: matriz };
  const r = consolidar(e);
  assert.deepEqual(
    valores(r.filas[3].celdas, "decimas"),
    [0, 751, 2254, 751, 80, 471],
  );
  comprobarSumas(r);
  matriz.analisis = matriz.desarrollo = matriz.certificacion = 0;
  matriz.cab = matriz.pir = 50;
  assert.deepEqual(
    valores(consolidar(e).filas[3].celdas, "decimas"),
    [0, 1014, 2179, 564, 80, 470],
  );
  assert.equal(e.matrizDistribucionFases[rol.id].cab, 50);
});

test("los centavos se ajustan en la última fase con costo y el ITO sin base no reparte horas", () => {
  const e = ejemplo();
  e.rolesCostos[0].tarifaPen = 0.01;
  const r = consolidar(
    e,
    8,
    duracion([1, 1, 1, 1, 1, 1], [1.4, 1.4, 0.1, 0, 0, 0]),
  );
  assert.deepEqual(valores(r.filas[0].celdas, "centavos"), [1, 2, 0, 0, 0, 0]);
  assert.deepEqual(
    valores(r.filas.at(-1).celdas, "decimas"),
    [0, 0, 0, 0, 0, 0],
  );
  comprobarSumas(r);
});
