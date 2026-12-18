import assert from "node:assert/strict";
import { after, test } from "node:test";
import {
  analisisObligatoriosCompletos,
  crearServidorPruebas,
} from "./helpers.mjs";

const { server, cargar } = await crearServidorPruebas();
after(() => server.close());
const {
  calcularRolesCostos,
  calcularImportesRol,
  sumaPorcentajes,
  esDistribucionValida,
  motivoBloqueoRoles,
} = await cargar("utils/calculoRolesCostos");
const { rolesCostosService } = await cargar("services/rolesCostosService");
const { crearAnalisisVacio } = await cargar("utils/analisisValidation");
const { parsearEstadoEstimacion } = await cargar("utils/borradoresSchema");
const { formatPEN, formatearPorcentajeRol } = await cargar(
  "utils/formatosEstimacion",
);
const {
  actualizarRolesCostosEnEstimacion,
  confirmarRolesCostos,
  crearEstimacionVacia,
  puedeAccederEtapa,
} = await cargar("utils/estimacionState");

const horasEjemplo = {
  gestion: 156,
  desarrollo: 615.3,
  calidad: 287.8,
  ito: 0,
};
const propuesta = () =>
  rolesCostosService.aplicar({ accion: "inicializar" }, []).roles;

test("distribuye las horas de referencia entre seis roles y deriva presupuesto y tarifa ponderada", () => {
  const resultado = calcularRolesCostos(propuesta(), horasEjemplo, 1059.1);
  assert.equal(resultado.distribucionValida, true);
  assert.equal(resultado.esfuerzoConsistente, true);
  assert.equal(motivoBloqueoRoles(resultado), null);
  assert.equal(resultado.totales.horasAsignadas, 1059.1);
  assert.equal(resultado.totales.costoTotal, 121953.46);
  assert.equal(formatPEN(resultado.totales.costoTotal), "S/ 121,953.46");
  assert.equal(resultado.totales.tarifaPonderada.toFixed(2), "115.15");
  assert.equal(resultado.totales.porcentajeDistribuido, 100);
  assert.equal(resultado.totales.rolesActivos, 6);
  assert.deepEqual(
    resultado.grupos.map((grupo) => [
      grupo.horasDisciplina,
      grupo.sumaPorcentaje,
    ]),
    [
      [156, 100],
      [615.3, 100],
      [287.8, 100],
      [0, 100],
    ],
  );
  assert.deepEqual(
    resultado.grupos.flatMap((grupo) =>
      grupo.roles.map(({ rol, horasAsignadas, costoTotal }) => [
        rol.nombre,
        rol.esIA,
        horasAsignadas,
        costoTotal,
      ]),
    ),
    [
      ["Jefe de Proyecto", true, 156, 23563.8],
      ["Arquitecto de Software", true, 92.29499999999999, 15407.73],
      ["Analista Funcional", true, 92.29499999999999, 9538.69],
      ["Desarrolladores Senior", true, 430.7099999999999, 49647.94],
      ["Tester Sr", true, 287.8, 23795.3],
      ["Soporte ITO", false, 0, 0],
    ],
  );
});

test("calcula por rol con precisión completa y redondea solo costo y presentación", () => {
  const quince = calcularImportesRol(615.3, 15, 103.35);
  assert.ok(Math.abs(quince.horasAsignadas - 92.295) < 1e-9);
  assert.equal(quince.costoTotal, 9538.69);
  const diez = calcularImportesRol(615.3, 10, 103.35);
  assert.ok(Math.abs(diez.horasAsignadas - 61.53) < 1e-9);
  assert.equal(diez.costoTotal, 6359.13);
  assert.deepEqual(calcularImportesRol(0, 100, 151.05), {
    horasAsignadas: 0,
    costoTotal: 0,
  });
  assert.equal(
    esDistribucionValida(
      sumaPorcentajes([
        { porcentaje: 33.3 },
        { porcentaje: 33.3 },
        { porcentaje: 33.4 },
      ]),
    ),
    true,
  );
  assert.equal(esDistribucionValida(99.99), false);
  assert.equal(formatearPorcentajeRol(15), "15%");
  assert.equal(formatearPorcentajeRol(12.5), "12.5%");
  assert.equal(formatearPorcentajeRol(100, true), "100.0%");
});

test("permite guardar un alta o una baja aunque las disciplinas queden fuera del 100 %", () => {
  const inicial = propuesta();
  const datos = {
    disciplina: "desarrollo",
    nombre: "Especialista",
    tarifaPen: 103.35,
    porcentaje: 10,
    comentario: "",
  };
  const { roles: ampliados } = rolesCostosService.aplicar(
    { accion: "agregar", datos },
    inicial,
  );
  const agregado = calcularRolesCostos(ampliados, horasEjemplo, 1059.1);
  const desarrollo = agregado.grupos[1];
  assert.equal(desarrollo.roles.at(-1).rol.nombre, "Especialista");
  assert.equal(desarrollo.roles.at(-1).rol.esIA, false);
  assert.equal(desarrollo.roles.at(-1).costoTotal, 6359.13);
  assert.equal(desarrollo.sumaPorcentaje, 110);
  assert.equal(desarrollo.esValida, false);
  assert.notEqual(motivoBloqueoRoles(agregado), null);

  const analista = inicial.find((rol) => rol.nombre === "Analista Funcional");
  const { roles: restantes } = rolesCostosService.aplicar(
    { accion: "eliminar", id: analista.id },
    inicial,
  );
  const recortado = calcularRolesCostos(restantes, horasEjemplo, 1059.1);
  assert.equal(recortado.grupos[1].sumaPorcentaje, 85);
  assert.equal(recortado.totales.rolesActivos, 5);
  assert.ok(Math.abs(recortado.totales.horasAsignadas - 966.805) < 1e-9);
  assert.equal(recortado.totales.costoTotal, 112414.77);
  assert.notEqual(motivoBloqueoRoles(recortado), null);
  assert.equal(inicial.length, 6);
});

test("conserva la identidad, disciplina y procedencia al editar y deriva los nuevos costos al cambiar Resumen", () => {
  const inicial = propuesta();
  const arquitecto = inicial.find(
    (rol) => rol.nombre === "Arquitecto de Software",
  );
  const datos = {
    ...arquitecto,
    nombre: "Arquitecto revisado",
    comentario: "Integración",
    tarifaPen: 170,
  };
  const { roles: editados } = rolesCostosService.aplicar(
    { accion: "editar", id: arquitecto.id, datos },
    inicial,
  );
  const editado = editados.find((rol) => rol.id === arquitecto.id);
  assert.equal(editado.nombre, "Arquitecto revisado");
  assert.equal(editado.disciplina, "desarrollo");
  assert.equal(editado.esIA, true);
  assert.equal(editado.comentario, "Integración");
  assert.equal(editado.tarifaPen, 170);
  assert.equal(
    calcularRolesCostos(editados, horasEjemplo, 1059.1).totales.costoTotal,
    122235.88,
  );

  const recalculado = calcularRolesCostos(
    inicial,
    { ...horasEjemplo, desarrollo: 605.3 },
    1049.1,
  );
  assert.deepEqual(
    recalculado.grupos[1].roles.map(({ horasAsignadas }) =>
      Number(horasAsignadas?.toFixed(3)),
    ),
    [90.795, 90.795, 423.71],
  );
  assert.equal(recalculado.totales.horasAsignadas, 1049.1);
  assert.equal(recalculado.totales.costoTotal, 120741.13);
  assert.equal(recalculado.totales.tarifaPonderada.toFixed(2), "115.09");
});

test("mantiene las cuatro disciplinas con cero horas y detecta diferencias por redondeo", () => {
  const ceros = { gestion: 0, desarrollo: 0, calidad: 0, ito: 0 };
  const vacio = calcularRolesCostos([], ceros, 0);
  assert.equal(vacio.grupos.length, 4);
  assert.ok(
    vacio.grupos.every(
      (grupo) => grupo.roles.length === 0 && grupo.sumaPorcentaje === 0,
    ),
  );
  assert.equal(vacio.totales.rolesActivos, 0);
  assert.equal(motivoBloqueoRoles(vacio), null);
  const sinHoras = calcularRolesCostos(propuesta(), ceros, 0);
  assert.equal(sinHoras.totales.horasAsignadas, 0);
  assert.equal(sinHoras.totales.costoTotal, 0);
  assert.equal(formatPEN(sinHoras.totales.costoTotal), "S/ 0.00");
  assert.equal(sinHoras.totales.tarifaPonderada, 0);
  assert.equal(sinHoras.distribucionValida, true);

  const conDiferencia = calcularRolesCostos(
    propuesta(),
    { ...ceros, desarrollo: 0.2 },
    0.2,
  );
  assert.equal(conDiferencia.distribucionValida, true);
  assert.equal(conDiferencia.esfuerzoConsistente, true);
  assert.ok(Math.abs(conDiferencia.totales.horasAsignadas - 0.2) < 1e-9);
  assert.equal(motivoBloqueoRoles(conDiferencia), null);
});

test("migra borradores, conserva listas vacías y habilita Fases y horas después de confirmar Roles y Tarifa", () => {
  const original = crearEstimacionVacia();
  const { rolesCostos, rolesCostosInicializados, ...legado } = original;
  const migrado = parsearEstadoEstimacion(legado);
  assert.deepEqual(migrado.rolesCostos, []);
  assert.equal(migrado.rolesCostosInicializados, false);

  const estimacion = actualizarRolesCostosEnEstimacion(original, propuesta());
  estimacion.analisis = analisisObligatoriosCompletos(crearAnalisisVacio);
  estimacion.estadosEtapas = {
    ...estimacion.estadosEtapas,
    resumen: "completada",
    "roles-costos": "pendiente",
  };
  assert.equal(puedeAccederEtapa(estimacion, "fases-costos"), false);
  const confirmada = confirmarRolesCostos(estimacion);
  assert.equal(confirmada.estadosEtapas["roles-costos"], "completada");
  assert.equal(confirmada.estadosEtapas["fases-costos"], "pendiente");
  assert.equal(confirmada.etapaActual, "fases-costos");
  assert.equal(puedeAccederEtapa(confirmada, "gestion"), false);
  assert.equal(puedeAccederEtapa(confirmada, "fases-costos"), true);

  const sinRoles = parsearEstadoEstimacion(
    actualizarRolesCostosEnEstimacion(confirmada, []),
  );
  assert.equal(sinRoles.rolesCostosInicializados, true);
  assert.deepEqual(sinRoles.rolesCostos, []);
  assert.equal(sinRoles.estadosEtapas["roles-costos"], "desactualizada");
  assert.equal(sinRoles.estadosEtapas["fases-costos"], "pendiente");
  assert.equal(puedeAccederEtapa(sinRoles, "fases-costos"), true);
});
