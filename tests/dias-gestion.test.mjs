import assert from "node:assert/strict";
import { after, test } from "node:test";
import { crearServidorPruebas } from "./helpers.mjs";

const { server, cargar } = await crearServidorPruebas();
after(() => server.close());
const { FASES } = await cargar("config/fasesCostos");
const { STEP_IDS, getPhaseBadge } = await cargar("config/steps");
const {
  calcularDiasGestion,
  crearEstadoDiasGestionInicial,
  validarEstadoDiasGestion,
  tieneErroresDiasGestion,
  calcularDiasRol,
} = await cargar("utils/calculoDiasGestion");
const {
  actualizarDiasGestionEnEstimacion,
  crearEstimacionVacia,
  confirmarDiasGestion,
  confirmarFasesCostos,
  confirmarEstimacionFinal,
  confirmarCronograma,
  puedeAccederEtapa,
  tieneCambiosSinGuardar,
} = await cargar("utils/estimacionState");
const { parsearEstadoEstimacion } = await cargar("utils/borradoresSchema");
const { calcularResumenEstimacion } = await cargar("utils/calculoResumen");
const { obtenerPrevioGestion } = await cargar("utils/calculoGestion");
const { formatearDecimal } = await cargar("utils/formatosEstimacion");

function porFase(valores) {
  return Object.fromEntries(
    FASES.map(({ id }, i) => [id, i < valores.length ? valores[i] : 0]),
  );
}

function fila(id, horas) {
  return {
    rol: { id, disciplina: id === "jp" ? "gestion" : "desarrollo" },
    horas: porFase(horas),
    horasRol: horas.reduce((a, b) => a + b, 0),
  };
}

const equipo = [
  fila("jp", [800]),
  fila("arquitectura", [0, 36]),
  fila("desarrollo", [0, 0, 255.8]),
  fila("qa", [0, 0, 0, 119]),
  fila("ito", [0, 0, 0, 0, 24, 20]),
];
function datos() {
  return {
    ...crearEstadoDiasGestionInicial(),
    personasPorRol: { desarrollo: 3, qa: 2 },
    asignacionesPorFase: porFase([50, 50, 50, 25, 50, 25]),
  };
}

test("orden de etapas, componentes y numeración", async () => {
  const { routeDefinitions } = await cargar("routes/routeDefinitions");
  assert.deepEqual(STEP_IDS, [
    "analisis",
    "requerimientos",
    "factores",
    "resumen",
    "roles-costos",
    "fases-costos",
    "dias-gestion",
    "estimacion-final",
    "cronograma",
    "documento-final",
  ]);
  assert.equal(
    getPhaseBadge("dias-gestion"),
    "Fase 7 de 10 · Planificación y entrega",
  );
  routeDefinitions.forEach(({ id, Component }, i) => {
    assert.ok(Component);
    assert.ok(getPhaseBadge(id).startsWith(`Fase ${i + 1} de 10 · `));
  });
});

test("capacidad, días sin redondeo previo, esfuerzo técnico y horas del jefe", () => {
  const r = calcularDiasGestion(equipo, datos());
  assert.deepEqual(
    r.equipo.map((f) => f.capacidadEfectiva),
    [1, 1, 2.3, 1.7, 1],
  );
  assert.equal(r.filasRoles.length, 4);
  assert.equal(r.filasRoles[0].celdas.analisis.dias, 4.5);
  assert.equal(r.filasRoles[0].celdas.planificacion.dias, null);
  assert.equal(
    formatearDecimal(r.filasRoles[1].celdas.desarrollo.dias),
    "13.9",
  );
  assert.equal(r.esfuerzoTecnicoHoras, 454.8);
  assert.deepEqual(
    r.resumenFases.map((f) => f.dias),
    [10, 5, 14, 9, 3, 3],
  );
  assert.equal(r.totalDias, 44);
  assert.equal(r.faseMasLarga.nombre, "Desarrollo y PU");
  assert.deepEqual(
    r.filasGestion.map((f) => f.horasGestion),
    [40, 20, 56, 18, 12, 6],
  );
  assert.equal(r.totalHorasGestion, 152);
  const otro = calcularDiasGestion(equipo, { ...datos(), horasPorJornada: 7 });
  assert.equal(otro.filasRoles[0].celdas.analisis.dias, 36 / 7);
  assert.deepEqual(
    otro.resumenFases.map((f) => f.dias),
    [10, 6, 16, 10, 4, 3],
  );
  assert.equal(otro.totalDias, 49);
  assert.equal(otro.totalHorasGestion, 148.75);
});

test("empates positivos, ceros, redondeo de máximos y orden de fases", () => {
  const r = calcularDiasGestion(
    [fila("a", [0, 80, 0.1]), fila("b", [0, 80])],
    datos(),
  );
  assert.ok(
    r.filasRoles.every(
      (f) => f.celdas.analisis.esMayorEsfuerzo && !f.celdas.pir.esMayorEsfuerzo,
    ),
  );
  assert.equal(r.faseMasLarga.faseId, "planificacion");
  assert.equal(r.resumenFases[2].dias, 1);
  assert.equal(calcularDiasRol(10, 0, 1), 0);
  assert.equal(calcularDiasRol(10, 8, 0), 0);
});

test("validación de jornada, capacidad, juicio y asignaciones también al confirmar", () => {
  const base = confirmarFasesCostos(crearEstimacionVacia());
  for (const cambios of [
    { horasPorJornada: 0 },
    { horasPorJornada: 25 },
    { horasPorJornada: null },
    { juicioExpertosPlanificacion: 0.1 },
    { juicioExpertosPlanificacion: -1 },
    ...[0, -1, 1.23].map((n) => ({
      capacidades: { ...datos().capacidades, 1: n },
    })),
    ...[101, -1, null].map((n) => ({ asignacionesPorFase: porFase([n]) })),
  ]) {
    const estado = { ...datos(), ...cambios };
    assert.ok(tieneErroresDiasGestion(validarEstadoDiasGestion(estado)));
    assert.throws(
      () => confirmarDiasGestion({ ...base, diasGestion: estado }),
      /Revisa/,
    );
  }
  assert.ok(
    !tieneErroresDiasGestion(
      validarEstadoDiasGestion({
        ...datos(),
        horasPorJornada: 24,
        juicioExpertosPlanificacion: 0,
        asignacionesPorFase: porFase([0, 100]),
      }),
    ),
  );
});

test("migración de Gestión y persistencia de cambios sin alterar los datos heredados", () => {
  const viejo = crearEstimacionVacia();
  delete viejo.diasGestion;
  delete viejo.estadosEtapas["dias-gestion"];
  viejo.etapaActual = "gestion";
  viejo.rolesGestion = [
    {
      perfil: "Jefe de Proyecto",
      origen: "Manual",
      alcance: "Coordinar",
      asignaciones: [
        {
          etapa: "Planificación",
          dias: 12,
          porcentaje: 37.5,
          comentario: "Seguimiento",
        },
      ],
    },
  ];
  const actual = parsearEstadoEstimacion(viejo);
  assert.equal(actual.etapaActual, "dias-gestion");
  assert.equal(actual.pestanaDiasGestion, "gestion");
  assert.ok(puedeAccederEtapa(actual, "dias-gestion"));
  assert.equal(actual.diasGestion.juicioExpertosPlanificacion, 12);
  assert.equal(actual.diasGestion.asignacionesPorFase.planificacion, 37.5);
  const modificado = actualizarDiasGestionEnEstimacion(actual, datos());
  assert.ok(tieneCambiosSinGuardar(modificado, actual));
  const nuevo = parsearEstadoEstimacion(JSON.parse(JSON.stringify(modificado)));
  assert.deepEqual(nuevo.diasGestion, datos());
  assert.deepEqual(nuevo.rolesGestion, viejo.rolesGestion);
  assert.deepEqual(
    calcularResumenEstimacion(nuevo),
    calcularResumenEstimacion(actual),
  );
  assert.equal(obtenerPrevioGestion(nuevo), obtenerPrevioGestion(actual));
});

test("un cambio de duración bloquea ambas etapas posteriores hasta reconfirmar", () => {
  const fases = confirmarFasesCostos(crearEstimacionVacia());
  const cronograma = confirmarEstimacionFinal(confirmarDiasGestion(fases));
  const documento = confirmarCronograma(cronograma);
  assert.ok(puedeAccederEtapa(documento, "documento-final"));
  const editada = actualizarDiasGestionEnEstimacion(documento, datos());
  assert.ok(!puedeAccederEtapa(editada, "cronograma"));
  assert.ok(!puedeAccederEtapa(editada, "documento-final"));
  assert.ok(
    puedeAccederEtapa(
      confirmarEstimacionFinal(confirmarDiasGestion(editada)),
      "cronograma",
    ),
  );
});

test("la matriz de Fases y horas alimenta los días por rol sin modificar el resumen", async () => {
  const { obtenerHorasPorRolYFase, crearMatrizDistribucion } = await cargar(
    "utils/calculoFasesHoras",
  );
  const { rolesCostosService } = await cargar("services/rolesCostosService");
  const e = crearEstimacionVacia();
  e.rolesCostos = rolesCostosService.aplicar(
    { accion: "inicializar" },
    [],
  ).roles;
  e.riesgos = [
    {
      id: "r1",
      nombre: "Riesgo",
      esIA: false,
      comentarios: "",
      horas: { desarrollo: 240, calidad: 0, gestion: 0, ito: 0 },
    },
  ];
  const antes = calcularResumenEstimacion(e);
  const matriz = crearMatrizDistribucion(e.rolesCostos);
  for (const rol of e.rolesCostos.filter(
    (rol) => rol.disciplina === "desarrollo",
  )) {
    matriz[rol.id] = porFase([0, 100]);
  }
  e.matrizDistribucionFases = matriz;
  const r = calcularDiasGestion(obtenerHorasPorRolYFase(e), e.diasGestion);
  assert.equal(r.equipo.length, e.rolesCostos.length);
  assert.equal(r.esfuerzoTecnicoHoras, 240);
  assert.equal(r.faseMasLarga.faseId, "analisis");
  assert.equal(r.faseMasLarga.dias, 21);
  const editada = actualizarDiasGestionEnEstimacion(e, {
    ...datos(),
    horasPorJornada: 7,
  });
  assert.deepEqual(calcularResumenEstimacion(editada), antes);
  assert.equal(
    calcularDiasGestion(obtenerHorasPorRolYFase(editada), editada.diasGestion)
      .faseMasLarga.dias,
    24,
  );
});

test("un borrador de ocho etapas descarta los días propios del cronograma anterior y requiere confirmar duración", () => {
  const original = crearEstimacionVacia();
  original.etapaActual = "cronograma";
  original.estadosEtapas["fases-costos"] = "completada";
  original.estadosEtapas.cronograma = "pendiente";
  original.cronograma[0].diasPlaneados = 23;
  delete original.estadosEtapas["dias-gestion"];
  delete original.diasGestion;
  const e = parsearEstadoEstimacion(original);
  assert.equal(e.etapaActual, "dias-gestion");
  assert.equal("diasPlaneados" in e.cronograma[0], false);
  assert.equal(puedeAccederEtapa(e, "cronograma"), false);
  assert.equal(
    puedeAccederEtapa(confirmarDiasGestion(e), "estimacion-final"),
    true,
  );
});
