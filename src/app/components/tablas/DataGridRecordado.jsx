"use client";

// DataGrid que recuerda filtros, orden y página mientras la pestaña esté
// abierta (sessionStorage). Así, al entrar a un pedido, factura, etc. y
// volver, la tabla queda como el usuario la dejó.
//
// Se usa igual que DataGrid. La memoria es por pantalla (ruta); si una
// pantalla tiene varias tablas, cada una lleva su `recordarComo`.

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { DataGrid, useGridApiRef } from "@mui/x-data-grid";

const leer = (clave) => {
  try {
    return JSON.parse(sessionStorage.getItem(clave) || "null") || {};
  } catch {
    return {};
  }
};

const guardar = (clave, parte, valor) => {
  try {
    const actual = leer(clave);
    sessionStorage.setItem(clave, JSON.stringify({ ...actual, [parte]: valor }));
  } catch {
    // sin sessionStorage (modo privado lleno, etc.): no se recuerda y ya
  }
};

export default function DataGridRecordado({
  recordarComo = "",
  apiRef: apiRefExterno,
  onFilterModelChange,
  onSortModelChange,
  onPaginationModelChange,
  ...props
}) {
  const pathname = usePathname();
  // Con paginación del servidor la pantalla maneja su propia página
  const paginaDelServidor = props.paginationMode === "server";
  const clave = `tabla:${pathname}:${recordarComo}`;
  const apiRefPropio = useGridApiRef();
  const apiRef = apiRefExterno || apiRefPropio;

  // Lo guardado se lee una sola vez al abrir la pantalla; mientras se
  // restaura no se escribe encima (la tabla avisa cambios al montarse).
  const restaurandoRef = useRef(true);
  const paginaPendienteRef = useRef(null);

  useEffect(() => {
    restaurandoRef.current = true;
    const guardado = leer(clave);
    const api = apiRef.current;
    if (api) {
      // Si la tabla no usa filtros de columna, no se restaura uno viejo invisible
      if (
        !props.disableColumnFilter &&
        (guardado.filtro?.items?.length || guardado.filtro?.quickFilterValues?.length)
      ) {
        api.setFilterModel(guardado.filtro);
      }
      if (guardado.orden?.length) api.setSortModel(guardado.orden);
    }
    paginaPendienteRef.current = paginaDelServidor ? null : guardado.pagina || null;
    const t = setTimeout(() => {
      restaurandoRef.current = false;
    }, 0);
    // Si los datos cambiaron y esa página ya no existe, no esperar para siempre
    const tLimite = setTimeout(() => {
      paginaPendienteRef.current = null;
    }, 20000);
    return () => {
      clearTimeout(t);
      clearTimeout(tLimite);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave]);

  // La página se restaura cuando ya hay filas suficientes para llegar a ella
  const totalFilas = props.rows?.length || 0;
  useEffect(() => {
    const pag = paginaPendienteRef.current;
    if (!pag || !apiRef.current) return;
    if (!pag.page) {
      paginaPendienteRef.current = null;
      if (pag.pageSize) apiRef.current.setPageSize?.(pag.pageSize);
      return;
    }
    if (totalFilas > pag.page * (pag.pageSize || 1)) {
      paginaPendienteRef.current = null;
      apiRef.current.setPaginationModel(pag);
    }
  }, [totalFilas, apiRef]);

  return (
    <DataGrid
      {...props}
      apiRef={apiRef}
      onFilterModelChange={(modelo, detalles) => {
        if (!restaurandoRef.current) guardar(clave, "filtro", modelo);
        onFilterModelChange?.(modelo, detalles);
      }}
      onSortModelChange={(modelo, detalles) => {
        if (!restaurandoRef.current) guardar(clave, "orden", modelo);
        onSortModelChange?.(modelo, detalles);
      }}
      onPaginationModelChange={(modelo, detalles) => {
        // Mientras no se haya llegado a la página guardada, no se pisa
        if (!restaurandoRef.current && !paginaPendienteRef.current && !paginaDelServidor) {
          guardar(clave, "pagina", modelo);
        }
        onPaginationModelChange?.(modelo, detalles);
      }}
    />
  );
}
