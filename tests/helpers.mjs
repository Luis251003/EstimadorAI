import { fileURLToPath } from "node:url";
import { createServer } from "vite";

export async function crearServidorPruebas({
  mocks = true,
  testingMock = true,
} = {}) {
  process.env.VITE_USE_MOCK_SERVICES = String(mocks);
  process.env.VITE_TESTING_USE_MOCK = String(testingMock);
  const server = await createServer({
    root: fileURLToPath(new URL("../", import.meta.url)),
    configFile: fileURLToPath(new URL("../vite.config.ts", import.meta.url)),
    mode: "test",
    logLevel: "error",
    server: { middlewareMode: true, watch: null },
    appType: "custom",
  });
  return {
    server,
    cargar: (ruta) => server.ssrLoadModule("/src/" + ruta + ".ts"),
  };
}

export class AlmacenMemoria {
  datos = new Map();
  getItem(clave) {
    return this.datos.get(clave) ?? null;
  }
  setItem(clave, valor) {
    this.datos.set(clave, String(valor));
  }
  removeItem(clave) {
    this.datos.delete(clave);
  }
  clear() {
    this.datos.clear();
  }
}

export function analisisObligatoriosCompletos(crearVacio) {
  return {
    ...crearVacio(),
    nombre: "P",
    descripcion: "D",
    objetivo: "O",
    problema: "P",
    alcance: "A",
    entregables: ["E"],
    lenguaje: "TypeScript",
    necesidades: [necesidad()],
  };
}

export function necesidad({
  id = "nf-1",
  nombre = "Acceso",
  detalle = "Autenticar usuario",
  ...resto
} = {}) {
  return {
    id,
    nombre,
    detalle,
    entregables: ["Pantalla de acceso"],
    aplicaciones: [],
    criterios: [],
    ...resto,
  };
}
