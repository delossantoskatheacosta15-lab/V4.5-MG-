// Ordena una lista por fecha, de la más reciente a la más antigua.
// Regla de la app: pedidos, facturas, cotizaciones y gestiones van en orden
// DESCENDENTE. Excepciones que van ASCENDENTE (las más viejas primero, para
// sacarlas primero): Cartera, y los pendientes / digitados por facturar
// (ordenarPorFechaAsc).
//
// Devuelve el mismo arreglo ordenado mientras la lista de entrada no cambie,
// para que las tablas no se redibujen de más.

const cache = new WeakMap();

const marcaDeTiempo = (valor) => {
  if (!valor) return -Infinity;
  const ms = new Date(valor).getTime();
  return Number.isNaN(ms) ? -Infinity : ms; // fechas inválidas al final
};

export function ordenarPorFechaDesc(lista, campo) {
  if (!Array.isArray(lista)) return [];

  let porCampo = cache.get(lista);
  if (!porCampo) {
    porCampo = new Map();
    cache.set(lista, porCampo);
  }
  if (porCampo.has(campo)) return porCampo.get(campo);

  const ordenada = [...lista].sort(
    (a, b) => marcaDeTiempo(b?.[campo]) - marcaDeTiempo(a?.[campo]),
  );
  porCampo.set(campo, ordenada);
  return ordenada;
}

// De la más antigua a la más reciente (fechas inválidas al final)
const cacheAsc = new WeakMap();
export function ordenarPorFechaAsc(lista, campo) {
  if (!Array.isArray(lista)) return [];

  let porCampo = cacheAsc.get(lista);
  if (!porCampo) {
    porCampo = new Map();
    cacheAsc.set(lista, porCampo);
  }
  if (porCampo.has(campo)) return porCampo.get(campo);

  const valor = (x) => {
    const ms = marcaDeTiempo(x?.[campo]);
    return ms === -Infinity ? Infinity : ms;
  };
  const ordenada = [...lista].sort((a, b) => valor(a) - valor(b));
  porCampo.set(campo, ordenada);
  return ordenada;
}
