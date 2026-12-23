import assert from "node:assert/strict";
import { after, test } from "node:test";
import {
  analisisObligatoriosCompletos,
  crearServidorPruebas,
} from "./helpers.mjs";

const { server, cargar } = await crearServidorPruebas();
after(() => server.close());
const { calcularResumenEstimacion, sumarColumnasResumen, totalHorasResumen } =
  await cargar("utils/calculoResumen");
const {
  confirmarResumen,
  confirmarFactores,
  actualizarRiesgosEnEstimacion,
  crearEstimacionVacia,
  puedeAccederEtapa,
} = await cargar("utils/estimacionState");
const { formatearHoras, formatearDecimal } = await cargar(
  "utils/formatosEstimacion",
);
const { calcularMedidas } = await cargar("utils/calculoRequerimientos");
const { porFase } = await cargar("utils/porFase");
const { crearAnalisisVacio } = await cargar("utils/analisisValidation");
const { riesgosService } = await cargar("services/riesgosService");
const { parsearEstadoEstimacion } = await cargar("utils/borradoresSchema");

function fila(gestion, desarrollo, calidad, ito) {
  const horas = { gestion, desarrollo, calidad, ito };
  return { horas, total: totalHorasResumen(horas) };
}

test("consolida las cifras de referencia y conserva la proporción antes de formatear", () => {
  const filas = [
    fila(0, 438.1, 0, 0),
    fila(0, 78.8, 8.8, 0),
    fila(0, 15.4, 15.3, 0),
    fila(156, 0, 0, 0),
    fila(0, 0, 200.7, 0),
    fila(0, 73, 63, 0),
    fila(0, 0, 0, 0),
    fila(0, 10, 0, 0),
  ];
  const { horas, total, porcentajes } = sumarColumnasResumen(filas);
  assert.equal(formatearHoras(total), "1,059.1 h");
  assert.deepEqual(Object.values(horas).map(formatearHoras), [
    "156.0 h",
    "615.3 h",
    "287.8 h",
    "0.0 h",
  ]);
  assert.deepEqual(
    Object.values(porcentajes).map((valor) => formatearDecimal(valor, "%")),
    ["14.7%", "58.1%", "27.2%", "0.0%"],
  );
  assert.equal(porcentajes.desarrollo, (horas.desarrollo / total) * 100);
  const sinDependencia = sumarColumnasResumen(filas.slice(0, -1));
  assert.equal(formatearHoras(sinDependencia.total), "1,049.1 h");
  assert.equal(formatearHoras(sinDependencia.horas.desarrollo), "605.3 h");
});

function crearEscenario() {
  const estimacion = crearEstimacionVacia();
  estimacion.analisis = analisisObligatoriosCompletos(crearAnalisisVacio);
  const medidas = calcularMedidas(
    {
      complejidadCodigo: "promedio",
      complejidadRequerimiento: "simple",
      usabilidad: 1,
    },
    estimacion.analisis.lenguaje,
  );
  estimacion.requerimientos = [
    {
      id: "req-1",
      codigo: "REQ-001",
      nombre: "Cola de eventos",
      descripcion: "Publicar eventos",
      complejidadCodigo: "promedio",
      complejidadRequerimiento: "simple",
      usabilidad: 1,
      necesidadId: "nf-1",
      plataforma: "API",
      comentario: null,
      origen: "Manual",
      ...medidas,
    },
  ];
  const factor = {
    nombre: "Revisión",
    descripcion: "",
    comentario: "",
    porcentajeBase: 20,
    porcentajeDesarrollo: 60,
    porcentajeCalidad: 40,
    origen: "Manual",
  };
  estimacion.factores = [
    { ...factor, id: "f1", grupo: "comunes" },
    { ...factor, id: "f2", grupo: "especificos", porcentajeBase: 10 },
  ];
  estimacion.rolesGestion = [
    {
      perfil: "Jefe de Proyecto",
      alcance: "",
      origen: "Manual",
      asignaciones: [
        { etapa: "Planificación", dias: 7.5, porcentaje: 50, comentario: "" },
      ],
    },
  ];
  estimacion.actividadesTesting = [
    {
      id: "t1",
      nombre: "Validación",
      metodo: "fijo",
      parametro: 11.35,
      referenciaUat1: false,
      comentario: "",
      origen: "Manual",
      equipo: "Calidad",
    },
  ];
  estimacion.estaticos = {
    categorias: [{ id: "cab", nombre: "CAB", base: true }],
    factores: [
      {
        id: "e1",
        categoriaId: "cab",
        nombre: "Soporte",
        comentario: "",
        origen: "Manual",
        horas: { Desarrollo: 3, Calidad: 2 },
      },
    ],
  };
  estimacion.soporteIto = [
    {
      id: "i1",
      especialidad: "Perfil base",
      comentario: "",
      esIA: false,
      horas: porFase(() => 0.5),
    },
    {
      id: "i2",
      especialidad: "Perfil personalizado",
      comentario: "",
      esIA: false,
      horas: porFase(() => 0.75),
    },
  ];
  estimacion.riesgos = riesgosService.aplicar(
    { accion: "inicializar" },
    [],
  ).riesgos;
  estimacion.estadosEtapas = {
    ...estimacion.estadosEtapas,
    analisis: "completada",
    requerimientos: "completada",
    factores: "completada",
    resumen: "pendiente",
  };
  estimacion.factoresInicializados =
    estimacion.gestionInicializada =
    estimacion.testingInicializado =
    estimacion.estaticosInicializados =
    estimacion.soporteItoInicializado =
    estimacion.riesgosInicializados =
      true;
  return estimacion;
}

test("lee las fuentes consolidadas y asigna todos los perfiles por etapas a ITO", () => {
  const estimacion = crearEscenario();
  const { filas, totales, consistente } = calcularResumenEstimacion(estimacion);
  const esfuerzoBase = estimacion.requerimientos[0].esfuerzo;
  assert.deepEqual(
    filas.map((item) => item.id),
    [
      "base",
      "comunes",
      "especificos",
      "testing",
      "estaticos",
      "soporteIto",
      "riesgos",
    ],
  );
  assert.deepEqual(filas[0].horas, fila(0, esfuerzoBase, 0, 0).horas);
  assert.equal(filas[1].horas.desarrollo, esfuerzoBase * 0.2 * 0.6);
  assert.equal(filas[2].horas.calidad, esfuerzoBase * 0.1 * 0.4);
  assert.deepEqual(
    filas.slice(3).map(({ horas }) => horas),
    [
      fila(0, 0, 11.35, 0).horas,
      fila(0, 3, 2, 0).horas,
      fila(0, 0, 0, 7.5).horas,
      fila(0, 10, 0, 0).horas,
    ],
  );
  assert.equal(totales.total, totalHorasResumen(totales.horas));
  assert.equal(consistente, true);
});

test("mantiene cero cuando no hay horas y señala esfuerzos que no se pueden consolidar", () => {
  const resumen = calcularResumenEstimacion(crearEstimacionVacia());
  assert.equal(resumen.totales.total, 0);
  assert.deepEqual(resumen.totales.porcentajes, fila(0, 0, 0, 0).horas);
  const estimacion = crearEscenario();
  estimacion.analisis.lenguaje = "";
  assert.equal(calcularResumenEstimacion(estimacion).totales.total, null);
  assert.throws(() => confirmarResumen(estimacion), /Revisa las horas/);
});

test("confirma Resumen, conserva el acceso a planificación tras cambios y permite reconfirmar", () => {
  const antes = crearEscenario();
  assert.equal(puedeAccederEtapa(antes, "resumen"), true);
  assert.equal(puedeAccederEtapa(antes, "roles-costos"), false);
  const confirmada = parsearEstadoEstimacion(confirmarResumen(antes));
  assert.equal(confirmada.etapaActual, "roles-costos");
  assert.equal(confirmada.estadosEtapas.resumen, "completada");
  assert.equal(confirmada.estadosEtapas["roles-costos"], "pendiente");
  assert.equal(puedeAccederEtapa(confirmada, "roles-costos"), true);
  assert.equal(puedeAccederEtapa(confirmada, "fases-costos"), false);
  const editada = actualizarRiesgosEnEstimacion(
    confirmada,
    confirmada.riesgos.filter((riesgo) => !riesgo.esIA),
  );
  assert.equal(editada.estadosEtapas.resumen, "desactualizada");
  assert.equal(editada.estadosEtapas["roles-costos"], "pendiente");
  assert.equal(puedeAccederEtapa(editada, "roles-costos"), true);
  assert.throws(() => confirmarResumen(editada), /confirma Factores/);
  const reconfirmada = confirmarResumen(confirmarFactores(editada));
  assert.equal(reconfirmada.estadosEtapas.resumen, "completada");
  assert.equal(reconfirmada.estadosEtapas["roles-costos"], "pendiente");
});
