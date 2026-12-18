import assert from "node:assert/strict";
import { after, test } from "node:test";
import { crearServidorPruebas } from "./helpers.mjs";

const { server, cargar } = await crearServidorPruebas({ mocks: false });
after(() => server.close());
const {
  calcularGestion,
  diasGestionValidos,
  obtenerPrevioGestion,
  porcentajeGestionValido,
} = await cargar("utils/calculoGestion");
const { gestionService } = await cargar("services/gestionService");
const { testingService } = await cargar("services/testingService");
const { catalogoEstaticos } = await cargar("services/estaticosService");
const { riesgosService } = await cargar("services/riesgosService");
const { proponerFactores } = await cargar("services/factoresService");
const { factoresTabDefinitions } = await cargar("config/pestanasFactores");
const {
  crearEstimacionVacia,
  actualizarGestionEnEstimacion,
  actualizarTestingEnEstimacion,
  actualizarEstaticosEnEstimacion,
  actualizarSoporteItoEnEstimacion,
  actualizarRiesgosEnEstimacion,
  inicializarFactoresEnEstimacion,
} = await cargar("utils/estimacionState");
const { calcularPestanasFactores } = await cargar("utils/acumuladosFactores");
const { calcularResumenEstimacion } = await cargar("utils/calculoResumen");
const { parsearEstadoEstimacion } = await cargar("utils/borradoresSchema");
const { ETAPAS_GESTION } = await cargar("config/gestion");
const { crearAnalisisVacio } = await cargar("utils/analisisValidation");
const { analisisObligatoriosCompletos } = await import("./helpers.mjs");

test("calcula días por jornada, dedicación y acumulado sin redondear filas", () => {
  const totales = calcularGestion(
    [
      { dias: 2.75, porcentaje: 12.5 },
      { dias: 0.125, porcentaje: 15 },
    ],
    19,
  );
  assert.deepEqual(
    totales.filas.map((fila) => fila.horas),
    [2.75, 0.15],
  );
  assert.equal(totales.filas[0].diasPorJornada, 22);
  assert.equal(totales.dias, 2.875);
  assert.equal(totales.horas, 2.9);
  assert.equal(totales.acumulado, 21.9);
});

test("las entradas inválidas dejan el cálculo pendiente y aceptan cero", () => {
  assert.ok(diasGestionValidos(0) && diasGestionValidos(1.1));
  assert.ok(diasGestionValidos(1.11) && !diasGestionValidos(-1));
  assert.ok(porcentajeGestionValido(0) && porcentajeGestionValido(100));
  assert.ok(porcentajeGestionValido(50.5) && !porcentajeGestionValido(101));
  assert.equal(calcularGestion([{ dias: 2, porcentaje: 101 }]).horas, null);
});

test("persiste el rol manual, invalida posteriores por totales y migra borradores antiguos", () => {
  const estimacion = crearEstimacionVacia();
  const { rolesGestion, gestionInicializada, ...anterior } = estimacion;
  assert.deepEqual(parsearEstadoEstimacion(anterior).rolesGestion, []);
  assert.equal(parsearEstadoEstimacion(anterior).gestionInicializada, false);
  const request = {
    accion: "agregar",
    perfil: "Jefe de Programa",
    alcance: "Gobierno",
    comentario: "Coordinar entregas",
    porcentajes: Object.fromEntries(
      ETAPAS_GESTION.map((etapa) => [etapa.nombre, 50]),
    ),
  };
  let { roles } = gestionService.aplicar(request, []);
  assert.throws(() => gestionService.aplicar(request, roles));
  estimacion.estadosEtapas.resumen = "completada";
  const actual = actualizarGestionEnEstimacion(estimacion, roles);
  const recargada = parsearEstadoEstimacion(actual);
  assert.equal(recargada.estadosEtapas.resumen, "desactualizada");
  assert.equal(recargada.rolesGestion[0].origen, "Manual");
  assert.equal(recargada.rolesGestion[0].alcance, "Gobierno");
  assert.deepEqual(
    recargada.rolesGestion[0].asignaciones.map((fila) => fila.comentario),
    Array(6).fill("Coordinar entregas"),
  );
  for (const etapa of ETAPAS_GESTION) {
    roles = gestionService.aplicar(
      { accion: "eliminar", perfil: request.perfil, etapa: etapa.nombre },
      roles,
    ).roles;
  }
  const vacia = parsearEstadoEstimacion(
    actualizarGestionEnEstimacion(actual, roles),
  );
  assert.deepEqual(vacia.rolesGestion, []);
  assert.equal(vacia.gestionInicializada, true);
});

test("elimina Gestión de Factores y mantiene su etapa independiente", () => {
  assert.deepEqual(
    factoresTabDefinitions.map((tab) => tab.id),
    ["comunes-especificos", "testing", "estaticos", "soporte-ito", "riesgos"],
  );
  let estimacion = crearEstimacionVacia();
  estimacion.analisis = analisisObligatoriosCompletos(crearAnalisisVacio);
  estimacion.requerimientos = [
    {
      id: "req-1",
      codigo: "REQ-001",
      nombre: "Portal",
      descripcion: "Acceso",
      programa: "Portal",
      plataforma: "Web",
      complejidadCodigo: "simple",
      complejidadRequerimiento: "simple",
      usabilidad: 1,
      comentario: "",
      necesidadId: null,
      origen: "Manual",
      aplicaciones: [],
      entregables: [],
      criteriosAceptacion: [],
    },
  ];
  estimacion = inicializarFactoresEnEstimacion(
    estimacion,
    proponerFactores(estimacion).factores,
  );
  estimacion = actualizarTestingEnEstimacion(
    estimacion,
    testingService.aplicar({ accion: "inicializar" }, [], 26.087).actividades,
  );
  estimacion = actualizarSoporteItoEnEstimacion(
    actualizarEstaticosEnEstimacion(estimacion, catalogoEstaticos()),
    [],
  );
  assert.ok(
    calcularPestanasFactores(estimacion).indicadores.riesgos.base !== null,
    "Riesgos no depende de Gestión",
  );
  assert.equal(
    obtenerPrevioGestion(estimacion),
    calcularResumenEstimacion(estimacion).totales.total,
  );
  estimacion = actualizarRiesgosEnEstimacion(
    estimacion,
    riesgosService.aplicar({ accion: "inicializar" }, []).riesgos,
  );
  assert.ok(
    obtenerPrevioGestion(estimacion) >
      calcularPestanasFactores(estimacion).indicadores.riesgos.base,
  );
});
