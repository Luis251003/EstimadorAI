import assert from "node:assert/strict";
import { after, beforeEach, describe, test } from "node:test";
import { AlmacenMemoria, crearServidorPruebas } from "./helpers.mjs";

const { server, cargar } = await crearServidorPruebas();
const { borradoresService } = await cargar("services/borradoresService");
const { crearEstimacionVacia } = await cargar("utils/estimacionState");
const { parsearEstadoEstimacion } = await cargar("utils/borradoresSchema");
const descriptorOriginal = Object.getOwnPropertyDescriptor(
  globalThis,
  "localStorage",
);
let almacen;
beforeEach(() => {
  almacen = new AlmacenMemoria();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    writable: true,
    value: almacen,
  });
});
after(async () => {
  if (descriptorOriginal)
    Object.defineProperty(globalThis, "localStorage", descriptorOriginal);
  else delete globalThis.localStorage;
  await server.close();
});

describe("Servicio de borradores local", () => {
  test("migra campos de análisis del formato anterior al DTO actual", () => {
    const estimacion = crearEstimacionVacia();
    estimacion.analisis.requisitosNoFuncionales = "Seguridad\nRendimiento";
    estimacion.analisis.necesidades = [
      {
        id: "nf-1",
        nombre: "Registrar pago",
        detalle: "Guardar un pago",
        entregables: ["Formulario"],
        aplicaciones: ["Portal"],
        criteriosAceptacion: ["Se asigna un folio"],
      },
    ];

    const normalizada = parsearEstadoEstimacion(estimacion);

    assert.deepEqual(normalizada.analisis.requisitosNoFuncionales, [
      "Seguridad",
      "Rendimiento",
    ]);
    assert.deepEqual(normalizada.analisis.necesidades[0].criterios, [
      "Se asigna un folio",
    ]);
  });

  test("empieza sin datos y guardar espera la latencia, captura el snapshot y actualiza el mismo id", async () => {
    assert.deepEqual((await borradoresService.listar()).borradores, []);
    assert.equal(almacen.datos.size, 0, "listar no realiza un autosave");
    const estimacion = crearEstimacionVacia();
    estimacion.analisis.nombre = "Primera versión";
    const inicio = Date.now();
    const pendiente = borradoresService.guardar({ estimacion });
    estimacion.analisis.nombre = "Edición durante la espera";
    assert.equal(
      almacen.datos.size,
      0,
      "guardar no persiste antes de completar la espera",
    );
    const primera = (await pendiente).borrador;
    assert.ok(
      Date.now() - inicio >= 650,
      "la respuesta debe respetar aproximadamente 700 ms",
    );
    assert.equal(primera.nombre, "Primera versión");
    assert.equal(primera.estimacion.analisis.nombre, "Primera versión");
    assert.ok(Date.parse(primera.actualizadoEn) >= inicio);
    const segunda = (await borradoresService.guardar({ estimacion })).borrador;
    const lista = (await borradoresService.listar()).borradores;
    assert.equal(lista.length, 1);
    assert.equal(segunda.id, primera.id);
    assert.ok(
      Date.parse(segunda.actualizadoEn) > Date.parse(primera.actualizadoEn),
    );
    assert.equal(lista[0].nombre, "Edición durante la espera");
    lista[0].estimacion.analisis.nombre = "Mutar respuesta";
    const guardado = JSON.parse([...almacen.datos.values()][0]);
    assert.equal(guardado.borradores[0].nombre, "Edición durante la espera");
  });

  test("consulta por nombre sin distinguir mayúsculas y ordena los más recientes primero", async () => {
    const primero = crearEstimacionVacia();
    primero.analisis.nombre = "Portal de ventas";
    const segundo = crearEstimacionVacia();
    segundo.analisis.nombre = "Portal interno";
    await borradoresService.guardar({ estimacion: primero });
    await borradoresService.guardar({ estimacion: segundo });
    const respuesta = await borradoresService.listar({
      consulta: "  PORTAL  ",
    });
    assert.deepEqual(
      respuesta.borradores.map((borrador) => borrador.id),
      [segundo.id, primero.id],
    );
    assert.deepEqual(
      (await borradoresService.listar({ consulta: "sin coincidencia" }))
        .borradores,
      [],
    );
  });

  test("cancelar antes o durante la espera no escribe datos", async () => {
    const yaCancelada = new AbortController();
    yaCancelada.abort();
    await assert.rejects(borradoresService.listar({}, yaCancelada.signal), {
      name: "AbortError",
    });
    const controlador = new AbortController();
    const operacion = borradoresService.guardar(
      { estimacion: crearEstimacionVacia() },
      controlador.signal,
    );
    controlador.abort();
    await assert.rejects(operacion, { name: "AbortError" });
    assert.equal(almacen.datos.size, 0);
  });

  test("elimina solo el borrador elegido y retira la clave al borrar el último", async () => {
    const primero = crearEstimacionVacia();
    primero.analisis.nombre = "Borrador para eliminar";
    const segundo = crearEstimacionVacia();
    segundo.analisis.nombre = "Borrador para conservar";
    await borradoresService.guardar({ estimacion: primero });
    await borradoresService.guardar({ estimacion: segundo });
    almacen.setItem("preferencia", "compacta");

    borradoresService.eliminar(primero.id);
    borradoresService.eliminar(primero.id);
    const respuesta = await borradoresService.listar();
    assert.deepEqual(
      respuesta.borradores.map((item) => item.id),
      [segundo.id],
    );
    const datos = JSON.parse(almacen.getItem("estimador.borradores.v1"));
    assert.deepEqual(
      datos.borradores.map((item) => item.id),
      [segundo.id],
    );

    borradoresService.eliminar(segundo.id);
    assert.equal(almacen.getItem("estimador.borradores.v1"), null);
    assert.equal(almacen.getItem("preferencia"), "compacta");
  });

  test("si falla el borrado, informa el error y conserva el borrador", async () => {
    const estimacion = crearEstimacionVacia();
    await borradoresService.guardar({ estimacion });
    almacen.removeItem = () => {
      throw new DOMException("Acceso bloqueado", "SecurityError");
    };
    assert.throws(
      () => borradoresService.eliminar(estimacion.id),
      /No se pudo eliminar/,
    );
    assert.equal(
      (await borradoresService.listar()).borradores[0].id,
      estimacion.id,
    );
  });

  test("datos dañados producen un error claro y nunca se sobrescriben silenciosamente", async () => {
    await borradoresService.guardar({ estimacion: crearEstimacionVacia() });
    const clave = [...almacen.datos.keys()][0];
    almacen.setItem(clave, "{JSON dañado");
    await assert.rejects(
      borradoresService.listar(),
      /dañados.*No se modificaron/,
    );
    await assert.rejects(
      borradoresService.guardar({ estimacion: crearEstimacionVacia() }),
      /dañados/,
    );
    assert.throws(
      () => borradoresService.eliminar("algún-borrador"),
      /dañados/,
    );
    assert.equal(almacen.getItem(clave), "{JSON dañado");
  });

  test("la cuota y el acceso denegado se distinguen de una lista vacía", async () => {
    almacen.setItem = () => {
      throw new DOMException("Cuota llena", "QuotaExceededError");
    };
    await assert.rejects(
      borradoresService.guardar({ estimacion: crearEstimacionVacia() }),
      /espacio suficiente/,
    );
    almacen.getItem = () => {
      throw new DOMException("Acceso bloqueado", "SecurityError");
    };
    await assert.rejects(borradoresService.listar(), /no permite leer/);
  });
});

describe("Compatibilidad y aislamiento de borradores locales", () => {
  const clave = "estimador.borradores.v1";
  function crear(nombre) {
    const estimacion = crearEstimacionVacia();
    estimacion.analisis.nombre = nombre;
    return {
      id: estimacion.id,
      nombre,
      actualizadoEn: new Date().toISOString(),
      estimacion,
    };
  }
  const cargar = (borradores) =>
    almacen.setItem(clave, JSON.stringify({ version: 1, borradores }));
  const registros = () => JSON.parse(almacen.getItem(clave)).borradores;

  test("un registro incompatible no bloquea el resto ni se pierde al guardar o eliminar otro", async () => {
    const antiguo = crear("Anterior");
    delete antiguo.estimacion.diasGestion;
    antiguo.estimacion.analisis.requisitosNoFuncionales = "Auditoría";
    const incompatible = crear("Revisar");
    incompatible.estimacion.analisis.entregables = [123];
    const vigente = crear("Vigente");
    cargar([antiguo, incompatible, vigente]);
    const antes = almacen.getItem(clave);
    const lista = await borradoresService.listar();
    assert.equal(almacen.getItem(clave), antes);
    assert.equal(lista.borradores.length, 2);
    assert.deepEqual(lista.incidencias, [
      {
        nombre: "Revisar",
        actualizadoEn: incompatible.actualizadoEn,
        motivo: "Datos incompatibles con la versión actual en Análisis.",
      },
    ]);
    borradoresService.autoguardar(vigente);
    borradoresService.eliminar(vigente.id);
    assert.deepEqual(registros(), [antiguo, incompatible]);
    assert.throws(
      () =>
        borradoresService.autoguardar({
          estimacion: { ...vigente.estimacion, id: incompatible.id },
        }),
      /protegido/,
    );
    borradoresService.eliminar(incompatible.id);
    assert.deepEqual(registros(), [antiguo, incompatible]);
  });

  test("protege los identificadores duplicados y conserva los registros sin identificador", async () => {
    const a = crear("Uno"),
      b = crear("Dos");
    cargar([a, a, null, b]);
    const respuesta = await borradoresService.listar();
    assert.deepEqual(
      respuesta.borradores.map((item) => item.id),
      [b.id],
    );
    assert.equal(respuesta.incidencias.length, 3);
    borradoresService.eliminar(b.id);
    assert.deepEqual(registros(), [a, a, null]);
  });

  test("recupera el identificador anterior en las etapas completadas", () => {
    const { estimacion } = crear("Legado");
    delete estimacion.estadosEtapas;
    estimacion.etapasCompletadas = [
      "analisis",
      "requerimientos",
      "estaticos-ito",
    ];
    estimacion.etapaActual = "estaticos-ito";
    const estado = parsearEstadoEstimacion(estimacion);
    assert.equal(estado.etapaActual, "factores");
    assert.equal(estado.estadosEtapas.requerimientos, "completada");
  });
  test("busca también los borradores incompatibles e informa qué falta sin modificar el historial", async () => {
    const incompleto = crear("Proyecto antiguo");
    delete incompleto.estimacion.analisis;
    cargar([incompleto, crear("Proyecto actual")]);
    const antes = almacen.getItem(clave);
    const resultado = await borradoresService.listar({ consulta: "ANTIGUO" });
    assert.equal(resultado.borradores.length, 0);
    assert.equal(resultado.incidencias.length, 1);
    assert.equal(
      resultado.incidencias[0].motivo,
      "Faltan los datos de Análisis.",
    );
    const actual = await borradoresService.listar({ consulta: "actual" });
    assert.equal(actual.borradores.length, 1);
    assert.equal(actual.incidencias.length, 0);
    assert.equal(almacen.getItem(clave), antes);
  });

  test("elimina solo la fila seleccionada incluso con un id duplicado o ausente", async () => {
    const primero = crear("Original");
    const copia = { ...primero, nombre: "Copia" };
    const otro = crear("Otro");
    cargar([otro, primero, null, copia]);
    const lista = await borradoresService.listar({ consulta: "Copia" });
    const seleccion = lista.incidencias[0];
    borradoresService.eliminarIncompatible(seleccion);
    assert.deepEqual(registros(), [otro, primero, null]);
    assert.throws(
      () => borradoresService.eliminarIncompatible(seleccion),
      /cambió/,
    );
    const nueva = await borradoresService.listar();
    assert.equal(nueva.borradores.length, 2);
    borradoresService.eliminarIncompatible(nueva.incidencias[0]);
    assert.deepEqual(registros(), [otro, primero]);
  });

  test("cancela el borrado si la lista cambió durante la confirmación", async () => {
    cargar([null]);
    const { incidencias } = await borradoresService.listar();
    const nuevo = crear("Nuevo");
    cargar([nuevo, null]);
    assert.throws(
      () => borradoresService.eliminarIncompatible(incidencias[0]),
      /cambió/,
    );
    assert.deepEqual(registros(), [nuevo, null]);
    const actual = await borradoresService.listar();
    borradoresService.eliminarIncompatible(actual.incidencias[0]);
    borradoresService.eliminar(nuevo.id);
    assert.equal(almacen.getItem(clave), null);
  });
});
