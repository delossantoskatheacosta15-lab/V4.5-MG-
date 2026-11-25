"use client";

import { Box, Paper, CircularProgress, Typography } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { useState } from "react";

const PedidosGrid = ({ pedidos, cargando, errorCarga, selectedRows }) => {
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 10,
  });

  const fDate = (dateString) => {
    const options = {
      year: "numeric",
      month: "short",
      day: "numeric",
    };
    return new Date(dateString).toLocaleDateString("es-ES", options);
  };

  const columnsP = [
    {
      field: "FECHA_PEDIDO",
      headerName: "FECHA",
      width: 150,
      renderCell: (params) => fDate(params.value),
    },
    {
      field: "PEDIDO",
      headerName: "PEDIDO",
      width: 130,
      cellClassName: "pedido-cell",
    },
    { field: "ESTADO", headerName: "ESTADO", width: 140 },
    {
      field: "AUTORIZADONOM",
      headerName: "AUTORIZADO",
      width: 150,
      cellClassName: "autor-cell",
    },
    {
      field: "TOTAL_A_FACTURAR",
      headerName: "TOTAL A FACTURAR",
      width: 200,
      type: "number",
      valueFormatter: (value) => {
        const numero = Number(value) || 0;
        const redondeado = Math.round(numero);
        return redondeado.toLocaleString();
      },
    },
    { field: "CreatedBy", headerName: "CREADO POR", width: 150 },
    { field: "U_EDITADOPOR", headerName: "EDITADO POR ", width: 150 },
    { field: "OBSERVACIONES", headerName: "NOTAS", width: 220 },
    { field: "COMENTARIO_CXC", headerName: "COMENTARIOS CL", width: 520 },
  ];

  return (
    <Paper
      elevation={3}
      sx={{
        width: "100%",
        boxShadow: 4,
        height: "auto", // Cambiado de 400 a auto
        display: "flex",
        minHeight: 400, // Altura mínima
      }}
    >
      <DataGrid
        density="compact"
        rows={cargando ? [] : pedidos || []}
        columns={columnsP}
        loading={cargando}
        getRowId={(row) => row.PEDIDO}
        pagination
        paginationMode="client"
        pageSizeOptions={[10, 20, 30]}
        paginationModel={paginationModel}
        onPaginationModelChange={setPaginationModel}
        rowSelectionModel={selectedRows}
        sx={{
          height: "auto", // Cambiado de 100% a auto
          width: "100%",
          minHeight: 400,
          "& .MuiDataGrid-main": {
            height: "auto",
          },
        }}
        slots={{
          noRowsOverlay: () => {
            if (cargando) {
              return (
                <Box
                  sx={{
                    height: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexDirection: "column",
                    gap: 2,
                    minHeight: 400,
                  }}
                >
                  <CircularProgress size={40} />
                  <Typography variant="h6" sx={{ color: "#1976d2" }}>
                    Cargando pedidos...
                  </Typography>
                </Box>
              );
            }
            if (errorCarga) {
              return (
                <Box
                  sx={{
                    height: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "1rem",
                    color: "#ff0000",
                    minHeight: 400,
                  }}
                >
                  Error de conexión. No se cargaron los datos
                </Box>
              );
            }
            return (
              <Box
                sx={{
                  height: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexDirection: "column",
                  gap: 1,
                  minHeight: 400,
                }}
              >
                <Typography variant="h6" sx={{ color: "#666" }}>
                  No se encontraron pedidos
                </Typography>
                <Typography variant="body2" sx={{ color: "#999" }}>
                  No hay pedidos disponibles para mostrar
                </Typography>
              </Box>
            );
          },
        }}
      />
    </Paper>
  );
};

export default PedidosGrid;
