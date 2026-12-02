// Caché en memoria (servidor Next) para consultas pesadas al backend.
//
// - Si los datos tienen menos de FRESCO_MS se devuelven directamente.
// - Si son más viejos pero de menos de MAXIMO_MS, se devuelven al instante y
//   se refrescan en segundo plano (la siguiente carga ya trae lo nuevo).
// - Si no hay datos o son muy viejos, se espera la consulta.
// - Si varias personas piden lo mismo a la vez, se hace UNA sola consulta.

const FRESCO_MS = 15 * 1000; // 15 segundos
const MAXIMO_MS = 10 * 60 * 1000; // 10 minutos

// globalThis: compartido entre rutas y estable entre recargas en modo dev
const almacen = (globalThis.__cacheBackend ??= new Map());

const leer = (clave) => {
  if (!almacen.has(clave)) almacen.set(clave, { version: 0 });
  return almacen.get(clave);
};

function consultar(clave, obtener) {
  const entrada = leer(clave);
  if (entrada.enCurso) return entrada.enCurso;

  const versionInicial = entrada.version;
  const enCurso = obtener()
    .then((datos) => {
      const actual = leer(clave);
      // Si hubo una invalidación mientras se consultaba, no se guardan
      // estos datos (podrían ser anteriores al cambio).
      if (actual.version === versionInicial) {
        actual.datos = datos;
        actual.fecha = Date.now();
      }
      return datos;
    })
    .finally(() => {
      const actual = leer(clave);
      if (actual.enCurso === enCurso) actual.enCurso = undefined;
    });

  entrada.enCurso = enCurso;
  return enCurso;
}

/**
 * @param {string} clave  identificador del caché
 * @param {() => Promise<any>} obtener  función que consulta el backend
 * @param {{ refrescar?: boolean }} opciones  refrescar: ignora el caché
 */
export async function conCache(clave, obtener, { refrescar = false } = {}) {
  const entrada = leer(clave);
  const edad = entrada.fecha ? Date.now() - entrada.fecha : Infinity;

  if (refrescar) {
    invalidarCache(clave);
    return consultar(clave, obtener);
  }

  if (entrada.datos !== undefined) {
    if (edad < FRESCO_MS) return entrada.datos;
    if (edad < MAXIMO_MS) {
      consultar(clave, obtener).catch(() => {});
      return entrada.datos;
    }
  }

  return consultar(clave, obtener);
}

/**
 * Datos guardados sin disparar ningún refresco (undefined si no hay o si son
 * más viejos que edadMaxima). Útil cuando otra consulta rápida no debe
 * quedar en cola detrás del refresco (el backend atiende de una en una).
 */
export function leerCache(clave, edadMaxima = MAXIMO_MS) {
  const entrada = leer(clave);
  if (entrada.datos === undefined || !entrada.fecha) return undefined;
  return Date.now() - entrada.fecha <= edadMaxima ? entrada.datos : undefined;
}

/** Milisegundos desde la última actualización (Infinity si no hay datos). */
export function edadCache(clave) {
  const entrada = leer(clave);
  return entrada.fecha && entrada.datos !== undefined
    ? Date.now() - entrada.fecha
    : Infinity;
}

/** Marca los datos como viejos: la próxima consulta irá al backend. */
export function invalidarCache(clave) {
  const entrada = leer(clave);
  entrada.version += 1;
  entrada.datos = undefined;
  entrada.fecha = undefined;
  entrada.enCurso = undefined;
}
