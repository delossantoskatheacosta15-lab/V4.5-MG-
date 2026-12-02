// Ordena una lista por fecha, de la más reciente a la más antigua.
// Regla de la app: pedidos, facturas, cotizaciones y gestiones van en orden
// DESCENDENTE. (Cartera es la excepción: va ascendente y no usa esta función.)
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
