// Identificador único por fila para las tablas (Data Grid).
//
// Un mismo artículo puede venir en varias líneas de un pedido, y un mismo
// pedido/factura varias veces en la lista de un artículo. Si la tabla usa ese
// código como id, React avisa "Encountered two children with the same key" y
// la tabla puede ocultar o mezclar filas. Esta función agrega `_idFila`
// (código + posición), que sí es único.
//
// Devuelve el mismo arreglo mientras la lista de entrada no cambie.

const cache = new WeakMap();

export function conIdFila(lista, campo) {
  if (!Array.isArray(lista)) return [];
  let porCampo = cache.get(lista);
  if (!porCampo) {
    porCampo = new Map();
    cache.set(lista, porCampo);
  }
  if (porCampo.has(campo)) return porCampo.get(campo);

  const resultado = lista.map((fila, indice) => ({
    ...fila,
    _idFila: `${fila?.[campo] ?? "fila"}-${indice}`,
  }));
  porCampo.set(campo, resultado);
  return resultado;
}

export const idFila = (row) => row._idFila;
