// Adaptador de selección para MUI X Data Grid 8+.
//
// Desde Data Grid 8 la selección ya no es un arreglo de ids sino un objeto
// { type: "include" | "exclude", ids: Set }. La app sigue trabajando con
// arreglos (como antes) y solo se convierte en el borde con la tabla:
//
//   rowSelectionModel={modeloSeleccion(selectedRows)}
//   onRowSelectionModelChange={(modelo, detalles) =>
//     setSelectedRows(idsSeleccion(modelo, detalles))}

// Mismo arreglo -> mismo objeto, para que la tabla no se re-sincronice
// en cada render.
const cache = new WeakMap();
const VACIO = Object.freeze({ type: "include", ids: new Set() });

/** Arreglo de ids (o un id suelto) -> modelo de selección de Data Grid. */
export function modeloSeleccion(ids) {
  if (ids && typeof ids === "object" && ids.ids instanceof Set) return ids;
  if (ids === null || ids === undefined || ids === "") return VACIO;
  if (!Array.isArray(ids)) return { type: "include", ids: new Set([ids]) };
  if (ids.length === 0) return VACIO;

  let modelo = cache.get(ids);
  if (!modelo) {
    modelo = { type: "include", ids: new Set(ids) };
    cache.set(ids, modelo);
  }
  return modelo;
}

/**
 * Modelo de selección de Data Grid -> arreglo de ids.
 * Con type "exclude" (p. ej. "seleccionar todo") se calculan los ids
 * seleccionados a partir de todas las filas de la tabla.
 */
export function idsSeleccion(modelo, detalles) {
  if (Array.isArray(modelo)) return modelo;
  if (!modelo || !(modelo.ids instanceof Set)) return [];

  if (modelo.type === "exclude") {
    const todos = detalles?.api?.getAllRowIds?.() ?? [];
    return todos.filter((id) => !modelo.ids.has(id));
  }
  return Array.from(modelo.ids);
}
