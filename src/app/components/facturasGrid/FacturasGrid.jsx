"use client";

import { Box, Paper, CircularProgress, Typography } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";

const FacturasGrid = ({ facturas, cargando, errorCarga, selectedRows }) => {
  const fDate = (dateString) => {
    const options = {
      year: "numeric",
      month: "short",
      day: "numeric",
    };
    return new Date(dateString).toLocaleDateString("es-ES", options);
  };

  const columnsF = [
    { field: "FACTURA", headerName: "FACTURA", width: 150 },
    {
      field: "FECHA_DESPACHO",
      headerName: "FECHA",
      width: 190,
      renderCell: (params) => fDate(params.value),
    },
    { field: "ANULADA", headerName: "AN", width: 100 },
    {
      field: "PRECIO_TOTAL",
      headerName: "V. FACT",
      width: 130,
      type: "number",
      valueFormatter: (value) => {
        const numero = Number(value) || 0;
        const redondeado = Math.round(numero);
        return redondeado.toLocaleString();
      },
    },
    {
      field: "PEDIDO",
      headerName: "PEDIDO",
      width: 130,
      cellClassName: "pedido-cell",
    },
    { field: "ARTICULO", headerName: "ARTICULO", width: 150 },
    { field: "DESCRIPCION", headerName: "DESCRIPCION", width: 700 },
    {
      field: "CANTIDAD",
      headerName: "CANT",
      width: 120,
      type: "number",
      valueFormatter: (value) => {
        const numero = Number(value) || 0;
        return numero % 1 === 0
          ? numero.toLocaleString("es-CO", {
              minimumFractionDigits: 0,
              maximumFractionDigits: 0,
            })
          : numero.toLocaleString("es-CO", {
              minimumFractionDigits: 1,
              maximumFractionDigits: 1,
            });
      },
    },
    {
      field: "PRECIO_UNITARIO",
      headerName: "PRECIO UNI.",
      width: 160,
      type: "number",
      valueFormatter: (value) => {
        const numero = Number(value) || 0;
        const redondeado = Math.round(numero);
        return redondeado.toLocaleString();
      },
    },
    {
      field: "PORCIVA",
      headerName: "%IVA",
      width: 100,
      type: "number",
      valueFormatter: (value) => {
        const numero = Number(value) || 0;
        const redondeado = Math.round(numero);
        return redondeado.toLocaleString();
      },
    },
    {
      field: "PORDESC",
      headerName: "%DESC",
      width: 120,
      type: "number",
      valueFormatter: (value) => {
        const numero = Number(value) || 0;
        return numero % 1 === 0
          ? numero.toLocaleString("es-CO", {
              minimumFractionDigits: 0,
              maximumFractionDigits: 0,
            })
          : numero.toLocaleString("es-CO", {
              minimumFractionDigits: 1,
              maximumFractionDigits: 1,
            });
      },
    },
    {
      field: "VDESC",
      headerName: "V DESC",
      width: 100,
      type: "number",
    },
    {
      field: "TOTAL_MERCADERIA",
      headerName: "V. TOTAL ",
      width: 140,
      type: "number",
      valueFormatter: (value) => {
        const numero = Number(value) || 0;
        const redondeado = Math.round(numero);
        return redondeado.toLocaleString();
      },
    },
    { field: "IDRUTERO", headerName: "ID RUTERO", width: 130 },
    { field: "IDGUIA", headerName: "ID GUIA", width: 130 },
    { field: "OBSERVACIONES", headerName: "OBSERVACIONES", width: 400 },
    { field: "RUBRO1", headerName: "DOCS 2", width: 200 },
  ];

  return (
    <Paper
      elevation={3}
      sx={{
        display: "flex",
        flexDirection: "column",
        borderRadius: 1,
        width: "100%",
        boxShadow: 4,
        height: "auto", // Mantener auto
        minHeight: "400px", // ✅ Altura mínima fija para evitar la animación
      }}
    >
      <DataGrid
        density="compact"
        rows={cargando || !facturas ? [] : facturas}
        columns={columnsF}
        loading={cargando}
        autoHeight // ✅ Añadir esta prop
        getRowId={(row) => row.ID}
        pageSizeOptions={[10, 20, 30]}
        rowSelectionModel={selectedRows}
        initialState={{
          pagination: {
            paginationModel: { page: 0, pageSize: 10 },
          },
        }}
        sx={{
          minHeight: "400px", // ✅ Altura mínima también en el DataGrid
        }}
        slots={{
          noRowsOverlay: () => {
            if (cargando) {
              return (
                <Box
                  sx={{
                    height: "400px", // ✅ Altura fija para el loading
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexDirection: "column",
                    gap: 2,
                  }}
                >
                  <CircularProgress size={40} />
                  <Typography variant="h6" sx={{ color: "#1976d2" }}>
                    Cargando facturas...
                  </Typography>
                </Box>
              );
            }
            if (errorCarga) {
              return (
                <Box
                  sx={{
                    height: "400px", // ✅ Altura fija para el error
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "1rem",
                    color: "#ff0000",
                  }}
                >
                  Error de conexión. No se cargaron los datos
                </Box>
              );
            }
            return (
              <Box
                sx={{
                  height: "400px", // ✅ Altura fija para vacío
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "1rem",
                  color: "#ff0000",
                  fontWeight: "bold",
                }}
              >
                No se encontraron resultados
              </Box>
            );
            // VERIFICACIÓN EXPLÍCITA DE DATOS
            if (!facturas || facturas.length === 0) {
              return (
                <Box
                  sx={{
                    height: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "1rem",
                    color: "#ff0000",
                    fontWeight: "bold",
                  }}
                >
                  No se encontraron resultados
                </Box>
              );
            }
            // Caso por defecto - no debería ocurrir normalmente
            return null;
          },
        }}
      />
    </Paper>
  );
};

export default FacturasGrid;
