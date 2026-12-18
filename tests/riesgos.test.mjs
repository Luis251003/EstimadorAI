import assert from "node:assert/strict";
import { after, test } from "node:test";
import { crearServidorPruebas } from "./helpers.mjs";

const { server, cargar } = await crearServidorPruebas();
after(() => server.close());
const { riesgosService } = await cargar("services/riesgosService");
const { calcularPestanasFactores } = await cargar("utils/acumuladosFactores");
const {
  calcularTotalesRiesgos,
  crearHorasRiesgo,
  describirHorasRiesgo,
  leerHorasRiesgo,
  tieneHorasRiesgo,
} = await cargar("utils/calculoRiesgos");
const {
  actualizarRiesgosEnEstimacion,
  crearEstimacionVacia,
  normalizarEstimacion,
  puedeAccederEtapa,
} = await cargar("utils/estimacionState");
const { parsearEstadoEstimacion } = await cargar("utils/borradoresSchema");

const catalogo = () =>
  riesgosService.aplicar({ accion: "inicializar" }, []).riesgos;

test("calcula los KPI del ejemplo y conserva el acumulado previo al eliminar la dependencia", () => {
  const riesgos = catalogo();
  assert.equal(riesgos.length, 1);
  assert.equal(riesgos[0].nombre, "Dependencia externa");
  assert.equal(riesgos[0].esIA, true);
  assert.ok(riesgos.every((r) => tieneHorasRiesgo(r.horas)));
  assert.deepEqual(calcularTotalesRiesgos(riesgos, 1049.1), {
    disciplinas: { gestion: 0, desarrollo: 10, calidad: 0, ito: 0 },
    total: 10,
    acumulado: 1059.1,
  });
  const { riesgos: restantes } = riesgosService.aplicar(
    { accion: "eliminar", id: riesgos[0].id },
    riesgos,
  );
  assert.deepEqual(calcularTotalesRiesgos(restantes, 1049.1), {
    disciplinas: crearHorasRiesgo(),
    total: 0,
    acumulado: 1049.1,
  });
  assert.equal(riesgos.length, 1);
});

test("valida horas, agrega al final, conserva origen y calcula el desglose real", () => {
  for (const [valor, esperado] of [
    [" ", 0],
    ["0.0", 0],
    ["2,5", 2.5],
    ["3.55", null],
    ["-0.1", null],
    ["1e2", null],
  ]) {
    assert.equal(leerHorasRiesgo(valor), esperado);
  }
  const inicial = catalogo();
  const datos = {
    nombre: " Contingencia propia ",
    comentarios: " Revisar ",
    horas: { gestion: 0, desarrollo: 6, calidad: 2, ito: 0 },
  };
  const { riesgos } = riesgosService.aplicar(
    { accion: "agregar", datos },
    inicial,
  );
  assert.equal(riesgos.at(-1).nombre, "Contingencia propia");
  assert.equal(riesgos.at(-1).esIA, false);
  assert.equal(
    describirHorasRiesgo(datos.horas),
    "6.0 h en Desarrollo y 2.0 h en Calidad",
  );
  assert.equal(describirHorasRiesgo(crearHorasRiesgo()), "0.0 h");
  assert.equal(calcularTotalesRiesgos(riesgos).total, 18);
  const { riesgos: editados } = riesgosService.aplicar(
    { accion: "editar", id: inicial[0].id, datos },
    riesgos,
  );
  assert.equal(editados[0].esIA, true);
  assert.equal(editados[0].comentarios, "Revisar");
  assert.equal(calcularTotalesRiesgos(editados).total, 16);
  assert.throws(() =>
    riesgosService.aplicar(
      { accion: "agregar", datos: { ...datos, nombre: " " } },
      riesgos,
    ),
  );
});

test("migra borradores antiguos, conserva una lista vacía guardada e invalida fases por cambios de distribución", () => {
  const original = crearEstimacionVacia();
  const { riesgos, riesgosInicializados, ...legado } = original;
  assert.deepEqual(parsearEstadoEstimacion(legado).riesgos, []);
  assert.equal(parsearEstadoEstimacion(legado).riesgosInicializados, false);
  assert.equal(
    calcularPestanasFactores(original).indicadores.riesgos.base,
    null,
  );
  assert.equal(puedeAccederEtapa(original, "resumen"), false);

  let estimacion = actualizarRiesgosEnEstimacion(original, catalogo());
  estimacion.estadosEtapas = {
    ...estimacion.estadosEtapas,
    factores: "completada",
    resumen: "completada",
  };
  const comentario = estimacion.riesgos.map((riesgo) => ({
    ...riesgo,
    comentarios: "Solo comentario",
  }));
  assert.equal(
    actualizarRiesgosEnEstimacion(estimacion, comentario).estadosEtapas.resumen,
    "completada",
  );
  const redistribuidos = estimacion.riesgos.map((riesgo) =>
    !riesgo.esIA
      ? riesgo
      : {
          ...riesgo,
          horas: { ...crearHorasRiesgo(), calidad: 10 },
        },
  );
  assert.equal(
    actualizarRiesgosEnEstimacion(estimacion, redistribuidos).estadosEtapas
      .resumen,
    "desactualizada",
  );
  estimacion = parsearEstadoEstimacion(
    actualizarRiesgosEnEstimacion(estimacion, []),
  );
  assert.deepEqual(estimacion.riesgos, []);
  assert.equal(estimacion.riesgosInicializados, true);

  const conRiesgosEnCero = actualizarRiesgosEnEstimacion(original, [
    ...catalogo(),
    {
      id: "sin-horas",
      nombre: "Riesgo en cero",
      esIA: false,
      comentarios: "",
      horas: crearHorasRiesgo(),
    },
  ]);
  const normalizada = normalizarEstimacion(conRiesgosEnCero);
  assert.equal(normalizada.riesgos.length, 1);
  assert.equal(normalizada.riesgos[0].nombre, "Dependencia externa");
});
