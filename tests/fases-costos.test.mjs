import assert from "node:assert/strict";
import { after, test } from "node:test";
import { crearServidorPruebas } from "./helpers.mjs";

const { server, cargar } = await crearServidorPruebas();
after(() => server.close());

const { calcularFasesCostos } = await cargar("utils/calculoFasesCostos");
const { calcularFasesDesdeEstimacion, revisarVigenciaFases } = await cargar(
  "utils/fasesDesdeEstimacion",
);
const { calcularRolesCostos } = await cargar("utils/calculoRolesCostos");
const { rolesCostosService } = await cargar("services/rolesCostosService");
const { formatearHoras, formatPEN, formatearPorcentajeRol } = await cargar(
  "utils/formatosEstimacion",
);
const {
  actualizarRolesCostosEnEstimacion,
  confirmarFasesCostos,
  confirmarDiasGestion,
  confirmarEstimacionFinal,
  confirmarRolesCostos,
  crearEstimacionVacia,
  puedeAccederEtapa,
} = await cargar("utils/estimacionState");

const fases = [
  "planificacion",
  "analisis",
  "desarrollo",
  "certificacion",
  "cab",
  "pir",
];
const fasesDeGestion = [40, 20, 44, 16, 16, 20];
const horasPorDisciplina = {
  gestion: 156,
  desarrollo: 615.3,
  calidad: 287.8,
  ito: 0,
};
const propuesta = () =>
  rolesCostosService.aplicar({ accion: "inicializar" }, []).roles;

function celdas(valores) {
  return Object.fromEntries(
    fases.map((fase, indice) => [fase, valores[indice] ?? 0]),
  );
}

function fuentesEjemplo() {
  return {
    gestion: new Map([["Jefe de Proyecto", celdas(fasesDeGestion)]]),
    ito: new Map([["Soporte ITO", celdas([])]]),
    estaticas: {
      desarrollo: { cab: 8, pir: 47 },
      calidad: { cab: 1, pir: 40 },
    },
    horasResumen: 1059.1,
    rolesValidos: true,
    politica: {
      estaticasPorRol: {
        desarrollo: "desarrolladores-senior",
        calidad: "tester-sr",
      },
      saldoCalidadCertificacion: true,
    },
  };
}

function filasRoles(
  roles = propuesta(),
  horas = horasPorDisciplina,
  total = 1059.1,
) {
  return calcularRolesCostos(roles, horas, total).grupos.flatMap(
    (grupo) => grupo.roles,
  );
}

function faseValores(columnas) {
  return fases.map((fase) => columnas[fase]);
}

test("distribuye seis roles con la curva, las asignaciones estáticas y las fases heredadas", () => {
  const resultado = calcularFasesCostos(filasRoles(), fuentesEjemplo());
  const { filas, totales, mayorInversion } = resultado;
  assert.equal(filas.length, 6);
  assert.equal(resultado.pendientes.length, 0);
  assert.deepEqual(faseValores(filas[0].horas), fasesDeGestion);
  assert.equal(filas.at(-1).rol.esIA, false);
  assert.deepEqual(faseValores(filas.at(-1).horas), [0, 0, 0, 0, 0, 0]);
  assert.deepEqual(faseValores(totales.horas).map(formatearHoras), [
    "40.0 h",
    "171.3 h",
    "369.0 h",
    "346.8 h",
    "25.0 h",
    "107.0 h",
  ]);
  assert.deepEqual(faseValores(totales.costos).map(formatPEN), [
    "S/ 6,042.00",
    "S/ 21,449.72",
    "S/ 46,233.81",
    "S/ 33,060.40",
    "S/ 3,421.64",
    "S/ 11,745.89",
  ]);
  assert.equal(formatearHoras(totales.totalHoras), "1,059.1 h");
  assert.equal(formatPEN(totales.totalCosto), "S/ 121,953.46");
  assert.equal(mayorInversion.id, "desarrollo");
  assert.equal(formatearHoras(mayorInversion.horas), "369.0 h");
  assert.equal(formatPEN(mayorInversion.costo), "S/ 46,233.81");
  assert.equal(
    formatearPorcentajeRol(mayorInversion.porcentaje, true),
    "37.9%",
  );
  assert.equal(
    formatearPorcentajeRol(resultado.porcentajeAsignado, true),
    "100.0%",
  );
  assert.equal(resultado.consistenteHoras, true);
  assert.equal(resultado.consistenteCosto, true);

  const senior = filas.find((fila) => fila.rol.id === "desarrolladores-senior");
  assert.equal(formatearHoras(senior.totalHoras), "430.7 h");
  assert.equal(formatPEN(senior.totalCosto), "S/ 49,647.94");
  assert.deepEqual(faseValores(senior.costos).map(formatPEN), [
    "S/ 0.00",
    "S/ 11,693.18",
    "S/ 25,118.69",
    "S/ 6,496.21",
    "S/ 922.16",
    "S/ 5,417.69",
  ]);
  assert.ok(Number.isFinite(senior.horas.analisis));
  assert.ok(Number.isFinite(senior.horas.desarrollo));
});

test("actualiza el costo del Jefe de Proyecto y todos sus consolidados al cambiar su tarifa", () => {
  const original = calcularFasesCostos(filasRoles(), fuentesEjemplo());
  const editados = propuesta().map((rol) =>
    rol.id === "jefe-proyecto" ? { ...rol, tarifaPen: 160 } : rol,
  );
  const actualizado = calcularFasesCostos(
    filasRoles(editados),
    fuentesEjemplo(),
  );
  const jefe = actualizado.filas.find(
    (fila) => fila.rol.id === "jefe-proyecto",
  );
  assert.equal(formatPEN(jefe.totalCosto), "S/ 24,960.00");
  assert.equal(
    formatPEN(actualizado.totales.costos.planificacion),
    "S/ 6,400.00",
  );
  assert.equal(formatPEN(actualizado.totales.totalCosto), "S/ 123,349.66");
  assert.deepEqual(actualizado.totales.horas, original.totales.horas);
});

test("traslada las fases de ITO y las suma cuando un perfil de Etapa 5 reúne varios orígenes", () => {
  const rol = propuesta().find((perfil) => perfil.id === "soporte-ito");
  const fuentes = fuentesEjemplo();
  fuentes.horasResumen = 15;
  fuentes.gestion.clear();
  fuentes.estaticas = {
    desarrollo: { cab: 0, pir: 0 },
    calidad: { cab: 0, pir: 0 },
  };
  fuentes.ito = new Map([
    ["Operaciones", celdas([0, 1, 0, 2, 0, 2])],
    ["Base de datos", celdas([2, 0, 4, 0, 1, 3])],
  ]);
  const resultado = calcularFasesCostos(
    [{ rol, horasAsignadas: 15, costoTotal: 1788.75 }],
    fuentes,
  );
  assert.deepEqual(faseValores(resultado.filas[0].horas), [2, 1, 4, 2, 1, 5]);
  assert.equal(resultado.totales.totalHoras, 15);
  assert.equal(formatPEN(resultado.totales.totalCosto), "S/ 1,788.75");
  assert.equal(resultado.consistenteHoras, true);
});

test("presenta totales en cero y ninguna fase de mayor inversión si no hay roles activos", () => {
  const fuentes = fuentesEjemplo();
  fuentes.gestion.clear();
  fuentes.ito.clear();
  fuentes.estaticas = {
    desarrollo: { cab: 0, pir: 0 },
    calidad: { cab: 0, pir: 0 },
  };
  fuentes.horasResumen = 0;
  const vacio = calcularFasesCostos([], fuentes);
  assert.deepEqual(vacio.filas, []);
  assert.deepEqual(faseValores(vacio.totales.horas), [0, 0, 0, 0, 0, 0]);
  assert.deepEqual(faseValores(vacio.totales.costos), [0, 0, 0, 0, 0, 0]);
  assert.equal(vacio.totales.totalHoras, 0);
  assert.equal(vacio.totales.totalCosto, 0);
  assert.equal(vacio.mayorInversion, null);
  assert.equal(vacio.porcentajeAsignado, 0);

  const ceros = { gestion: 0, desarrollo: 0, calidad: 0, ito: 0 };
  const conRoles = calcularFasesCostos(
    filasRoles(propuesta(), ceros, 0),
    fuentes,
  );
  assert.equal(conRoles.filas.length, 6);
  assert.equal(conRoles.totales.totalHoras, 0);
  assert.equal(conRoles.totales.totalCosto, 0);
  assert.equal(conRoles.porcentajeAsignado, 0);
  assert.deepEqual(conRoles.mayorInversion, {
    id: "planificacion",
    horas: 0,
    costo: 0,
    porcentaje: 0,
  });
});

test("mantiene pendientes el destino de CAB/PIR y la distribución del saldo de Calidad", () => {
  const fuentes = fuentesEjemplo();
  fuentes.politica = {
    estaticasPorRol: { desarrollo: null, calidad: "tester-sr" },
    saldoCalidadCertificacion: false,
  };
  const resultado = calcularFasesCostos(filasRoles(), fuentes);
  const senior = resultado.filas.find(
    (fila) => fila.rol.id === "desarrolladores-senior",
  );
  const tester = resultado.filas.find((fila) => fila.rol.id === "tester-sr");
  assert.equal(resultado.pendientes.length > 0, true);
  assert.equal(resultado.totales.totalCosto, null);
  assert.equal(senior.horasAsignadas, 430.7099999999999);
  assert.equal(senior.horas.cab, null);
  assert.equal(senior.horas.pir, null);
  assert.equal(tester.horasAsignadas, 287.8);
  assert.equal(tester.horas.certificacion, null);
  const jefe = resultado.filas.find((fila) => fila.rol.id === "jefe-proyecto");
  assert.deepEqual(faseValores(jefe.horas), fasesDeGestion);
});

test("detecta diferencias reales en Gestión y tolera el error binario al comparar consolidados", () => {
  const completas = filasRoles();
  const fuentes = fuentesEjemplo();
  fuentes.horasResumen = 1059.1000000001;
  assert.equal(calcularFasesCostos(completas, fuentes).consistenteHoras, true);

  fuentes.gestion.set("Jefe de Proyecto", celdas([39, 20, 44, 16, 16, 20]));
  const conDiferencia = calcularFasesCostos(completas, fuentes);
  assert.equal(conDiferencia.consistenteHoras, false);
  const jefe = conDiferencia.filas.find(
    (fila) => fila.rol.id === "jefe-proyecto",
  );
  assert.equal(jefe.horasAsignadas, 156);
  assert.equal(jefe.horas.planificacion, 39);
});

test("desempata la fase de mayor inversión por el orden del ciclo de vida", () => {
  const jefe = propuesta().find((rol) => rol.id === "jefe-proyecto");
  const fila = { rol: jefe, horasAsignadas: 20, costoTotal: 3021 };
  const fuentes = fuentesEjemplo();
  fuentes.horasResumen = 20;
  fuentes.gestion.set("Jefe de Proyecto", celdas([10, 10, 0, 0, 0, 0]));
  fuentes.estaticas = {
    desarrollo: { cab: 0, pir: 0 },
    calidad: { cab: 0, pir: 0 },
  };
  const resultado = calcularFasesCostos([fila], fuentes);
  assert.equal(resultado.mayorInversion.id, "planificacion");
  assert.equal(resultado.mayorInversion.porcentaje, 50);
});

function crearEstimacionParaFases() {
  const estimacion = crearEstimacionVacia();
  estimacion.rolesGestion = [
    {
      perfil: "Jefe de Proyecto",
      alcance: "",
      origen: "Manual",
      asignaciones: [
        { etapa: "Planificación", dias: 6, porcentaje: 50, comentario: "" },
      ],
    },
  ];
  estimacion.riesgos = [
    {
      id: "contingencia",
      nombre: "Contingencia",
      esIA: false,
      comentarios: "",
      horas: { desarrollo: 200, calidad: 0, gestion: 0, ito: 0 },
    },
  ];
  estimacion.rolesCostos = propuesta();
  estimacion.rolesCostosInicializados = true;
  estimacion.estadosEtapas.resumen = "completada";
  estimacion.estadosEtapas["roles-costos"] = "pendiente";
  return estimacion;
}

test("lee las fuentes reales y asigna las horas estáticas a los perfiles de Desarrollo y Calidad", () => {
  const estimacion = crearEstimacionParaFases();
  estimacion.estaticos = {
    categorias: [{ id: "cab", nombre: "CAB", base: true }],
    factores: [
      {
        id: "cab-desarrollo",
        categoriaId: "cab",
        nombre: "CAB",
        comentario: "",
        origen: "Manual",
        horas: { Desarrollo: 8, Calidad: 1 },
      },
    ],
  };
  assert.equal(puedeAccederEtapa(estimacion, "fases-costos"), false);
  const confirmada = confirmarRolesCostos(estimacion);
  const antes = structuredClone(confirmada);
  const resultado = calcularFasesDesdeEstimacion(confirmada);
  assert.equal(resultado.horasResumen, 209);
  assert.equal(resultado.totalesRoles.horasAsignadas, 209);
  assert.equal(resultado.totales.totalHoras, 209);
  assert.notEqual(resultado.totales.totalCosto, null);
  assert.equal(resultado.pendientes.length, 0);
  assert.equal(puedeAccederEtapa(confirmada, "cronograma"), false);
  const fasesConfirmadas = confirmarFasesCostos(confirmada);
  assert.equal(fasesConfirmadas.etapaActual, "dias-gestion");
  assert.equal(puedeAccederEtapa(fasesConfirmadas, "cronograma"), false);
  assert.equal(
    puedeAccederEtapa(confirmarDiasGestion(fasesConfirmadas), "cronograma"),
    false,
  );
  assert.notDeepEqual(confirmada, fasesConfirmadas);
});

test("Cronograma exige confirmar Estimación Final y se bloquea al revisar las fases", () => {
  const estimacion = confirmarRolesCostos(crearEstimacionParaFases());
  const calculo = calcularFasesDesdeEstimacion(estimacion);
  assert.equal(calculo.totales.totalHoras, 200);
  assert.equal(formatPEN(calculo.totales.totalCosto), "S/ 24,246.50");
  assert.deepEqual(calculo.pendientes, []);
  assert.equal(puedeAccederEtapa(estimacion, "cronograma"), false);
  const confirmada = confirmarEstimacionFinal(
    confirmarDiasGestion(confirmarFasesCostos(estimacion)),
  );
  assert.equal(confirmada.etapaActual, "cronograma");
  assert.equal(confirmada.estadosEtapas["fases-costos"], "completada");
  assert.equal(confirmada.estadosEtapas.cronograma, "pendiente");
  assert.equal(puedeAccederEtapa(confirmada, "cronograma"), true);
  assert.equal(puedeAccederEtapa(confirmada, "documento-final"), false);

  const navegada = { ...confirmada, etapaActual: "fases-costos" };
  assert.equal(revisarVigenciaFases(confirmada, navegada), navegada);
  const editados = confirmada.rolesCostos.map((rol) =>
    rol.id === "jefe-proyecto" ? { ...rol, tarifaPen: 160 } : rol,
  );
  const actualizada = revisarVigenciaFases(
    confirmada,
    actualizarRolesCostosEnEstimacion(confirmada, editados),
  );
  assert.equal(actualizada.estadosEtapas["fases-costos"], "desactualizada");
  assert.equal(actualizada.estadosEtapas.cronograma, "pendiente");
  assert.equal(puedeAccederEtapa(actualizada, "cronograma"), false);
  const nuevosImportes = calcularFasesDesdeEstimacion(actualizada);
  assert.equal(nuevosImportes.totales.totalHoras, calculo.totales.totalHoras);
  assert.equal(formatPEN(nuevosImportes.totales.totalCosto), "S/ 24,246.50");
});
