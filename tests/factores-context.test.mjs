import assert from "node:assert/strict";
import { after, beforeEach, describe, test } from "node:test";
import { createElement, useContext } from "react";
import { renderToString } from "react-dom/server";
import {
  analisisObligatoriosCompletos,
  crearServidorPruebas,
} from "./helpers.mjs";

const { server, cargar } = await crearServidorPruebas();
const { EstimacionContext, EstimacionProvider } = await server.ssrLoadModule(
  "/src/store/EstimacionContext.tsx",
);
const estados = await cargar("utils/estimacionState");
const { crearAnalisisVacio } = await cargar("utils/analisisValidation");
const { generarRequerimientosLocales } = await cargar(
  "services/requerimientosService",
);
const { factoresService, proponerFactores } = await cargar(
  "services/factoresService",
);
const { borradoresService } = await cargar("services/borradoresService");
const guardarOriginal = borradoresService.guardar,
  inicializarOriginal = factoresService.inicializar;
let guardados = [];
function borrador(estimacion) {
  return {
    id: estimacion.id,
    nombre: estimacion.analisis.nombre,
    actualizadoEn: new Date().toISOString(),
    estimacion: structuredClone(estimacion),
  };
}
function proyecto() {
  const inicial = estados.crearEstimacionVacia();
  inicial.analisis = analisisObligatoriosCompletos(crearAnalisisVacio);
  const request = {
    estimacionId: inicial.id,
    analisis: structuredClone(inicial.analisis),
  };
  return estados.confirmarRequerimientos(
    estados.aplicarGeneracion(
      inicial,
      generarRequerimientosLocales(request),
      request,
    ),
  );
}
function montar(estimacion = proyecto()) {
  let contexto;
  function Capturar() {
    contexto = useContext(EstimacionContext);
    return null;
  }
  // El render permite ejecutar los callbacks reales del Provider sin una dependencia DOM adicional.
  renderToString(
    createElement(EstimacionProvider, null, createElement(Capturar)),
  );
  contexto.cargarBorrador(borrador(estimacion));
  return contexto;
}
function diferida() {
  let resolver;
  const promesa = new Promise((resolve) => {
    resolver = resolve;
  });
  return { promesa, resolver };
}
beforeEach(() => {
  guardados = [];
  borradoresService.guardar = async ({ estimacion }) => {
    guardados.push(structuredClone(estimacion));
    return { borrador: borrador(estimacion) };
  };
  factoresService.inicializar = async (request) => proponerFactores(request);
});
after(async () => {
  borradoresService.guardar = guardarOriginal;
  factoresService.inicializar = inicializarOriginal;
  await server.close();
});

describe("Persistencia y concurrencia del Context de Factores", () => {
  test("inicializar y continuar durante la carga comparten una sola petición y persisten el catálogo completo", async () => {
    const contexto = montar(),
      espera = diferida();
    let llamadas = 0,
      request;
    factoresService.inicializar = (datos) => {
      llamadas++;
      request = datos;
      return espera.promesa;
    };
    const primera = contexto.inicializarFactores(),
      segunda = contexto.inicializarFactores();
    assert.equal(primera, segunda);
    const continuacion = contexto.completarFactores();
    assert.equal(llamadas, 1);
    assert.equal(
      guardados.length,
      0,
      "la inicialización no guarda automáticamente",
    );
    espera.resolver(proponerFactores(request));
    await Promise.all([primera, segunda, continuacion]);
    assert.equal(llamadas, 1);
    assert.equal(guardados.length, 1);
    assert.equal(guardados[0].factoresInicializados, true);
    assert.equal(guardados[0].factores.length, 7);
    assert.equal(guardados[0].estadosEtapas.factores, "completada");
    assert.equal(guardados[0].etapaActual, "resumen");
  });
  test("la propuesta tardía respeta el retroceso y no navega automáticamente a Factores", async () => {
    const contexto = montar(),
      espera = diferida();
    let request;
    factoresService.inicializar = (datos) => {
      request = datos;
      return espera.promesa;
    };
    const pendiente = contexto.inicializarFactores();
    contexto.cambiarEtapa("requerimientos");
    espera.resolver(proponerFactores(request));
    await pendiente;
    await contexto.guardarBorrador();
    assert.equal(guardados[0].etapaActual, "requerimientos");
    assert.equal(guardados[0].factoresInicializados, true);
  });
  test("cambiar de proyecto cancela la respuesta vieja sin borrar la promesa del proyecto nuevo", async () => {
    const contexto = montar(),
      peticiones = [];
    factoresService.inicializar = (request, signal) => {
      const espera = diferida();
      peticiones.push({ request, signal, ...espera });
      return espera.promesa;
    };
    const vieja = contexto.inicializarFactores();
    contexto.nuevaEstimacion();
    const nuevo = proyecto();
    contexto.cargarBorrador(borrador(nuevo));
    const vigente = contexto.inicializarFactores();
    assert.equal(peticiones[0].signal.aborted, true);
    peticiones[0].resolver(proponerFactores(peticiones[0].request));
    await assert.rejects(vieja, { name: "AbortError" });
    assert.equal(
      contexto.inicializarFactores(),
      vigente,
      "finally viejo conserva la inicialización nueva",
    );
    peticiones[1].resolver(proponerFactores(peticiones[1].request));
    await vigente;
    await contexto.guardarBorrador();
    assert.equal(guardados[0].id, nuevo.id);
    assert.equal(peticiones.length, 2);
  });
  test("si cambia el análisis durante la petición no se aplica una propuesta con datos antiguos", async () => {
    const original = proyecto(),
      contexto = montar(original),
      espera = diferida();
    let request;
    factoresService.inicializar = (datos) => {
      request = datos;
      return espera.promesa;
    };
    const pendiente = contexto.inicializarFactores();
    contexto.actualizarAnalisis({
      ...original.analisis,
      frameworks: ["React"],
    });
    espera.resolver(proponerFactores(request));
    await assert.rejects(pendiente, /datos cambiaron/);
    await contexto.guardarBorrador();
    assert.equal(guardados[0].factoresInicializados, false);
    assert.deepEqual(guardados[0].factores, []);
    await assert.rejects(contexto.completarFactores(), /Requerimientos/);
  });
  test("los errores de alta, edición y eliminación conservan exactamente el snapshot anterior", async () => {
    const original = proyecto(),
      inicializada = estados.inicializarFactoresEnEstimacion(
        original,
        proponerFactores(original).factores,
      );
    const contexto = montar(inicializada),
      existente = inicializada.factores[0];
    const guardarExitoso = borradoresService.guardar;
    borradoresService.guardar = async () => {
      throw new Error("No hay espacio suficiente para guardar.");
    };
    await assert.rejects(
      contexto.guardarFactor({ ...existente, nombre: "Migración" }),
      /espacio suficiente/,
    );
    await assert.rejects(
      contexto.guardarFactor(
        { ...existente, porcentajeBase: 15 },
        existente.id,
      ),
      /espacio suficiente/,
    );
    await assert.rejects(
      contexto.eliminarFactor(existente.id),
      /espacio suficiente/,
    );
    borradoresService.guardar = guardarExitoso;
    await contexto.guardarBorrador();
    assert.deepEqual(
      guardados[0],
      inicializada,
      "ningún CRUD fallido confirma un cambio en el store",
    );
  });
  test("eliminar todo y volver a cargar conserva la lista vacía sin regenerar", async () => {
    const original = proyecto(),
      inicializada = estados.inicializarFactoresEnEstimacion(
        original,
        proponerFactores(original).factores,
      ),
      contexto = montar(inicializada);
    for (const factor of inicializada.factores)
      await contexto.eliminarFactor(factor.id);
    const vacia = guardados.at(-1);
    assert.equal(vacia.factores.length, 0);
    assert.equal(vacia.factoresInicializados, true);
    contexto.cargarBorrador(borrador(vacia));
    factoresService.inicializar = () => {
      throw new Error("No debe volver a inicializar");
    };
    await contexto.inicializarFactores();
    await contexto.completarFactores();
    assert.deepEqual(guardados.at(-1).factores, []);
    assert.equal(guardados.at(-1).estadosEtapas.factores, "completada");
  });
  test("permite pasar a Testing o Gestión sin visitar pestañas previas autoinicializando en el nuevo orden", async () => {
    const inicial = estados.inicializarFactoresEnEstimacion(
      proyecto(),
      proponerFactores(proyecto()).factores,
    );
    const contexto = montar(inicial);
    await contexto.guardarTesting({ accion: "inicializar" });
    await contexto.guardarBorrador();
    assert.equal(guardados.at(-1).testingInicializado, true);
    assert.equal(guardados.at(-1).gestionInicializada, false);
    await contexto.guardarGestion({ accion: "inicializar" });
    await contexto.guardarBorrador();
    const final = guardados.at(-1);
    assert.equal(final.testingInicializado, true);
    assert.equal(final.estaticosInicializados, true);
    assert.equal(final.soporteItoInicializado, true);
    assert.equal(final.soporteIto.length, 4);
    assert.equal(final.riesgosInicializados, true);
    assert.equal(final.gestionInicializada, true);
  });
});
