"use client";

import { Box, Paper, CircularProgress, Typography } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";

const CarteraGrid = ({ cartera, cargando, errorCarga, selectedRows }) => {
  const fDate = (dateString) => {
    const options = {
      year: "numeric",
      month: "short",
      day: "numeric",
    };
    return new Date(dateString).toLocaleDateString("es-ES", options);
  };

  const columnsC = [
    { field: "DOC", headerName: "DOC", width: 130 },
    {
      field: "FECHADOC",
      headerName: "FECHA DOC",
      width: 190,
      renderCell: (params) => fDate(params.value),
    },
    {
      field: "FECHAVENC",
      headerName: "FECHA VENC",
      width: 190,
      renderCell: (params) => fDate(params.value),
    },
    {
      field: "NUMDOC",
      headerName: "NUM DOC",
      width: 150,
      cellClassName: "autor-cell",
    },
    {
      field: "DIASVENC",
      headerName: "VENC",
      width: 130,
      type: "number",
    },
    {
      field: "MONTO",
      headerName: "MONTO",
      width: 140,
      type: "number",
      valueFormatter: (value) => {
        const numero = Number(value) || 0;
        const redondeado = Math.round(numero);
        return redondeado.toLocaleString();
      },
    },
    {
      field: "SALDO",
      headerName: "SALDO",
      width: 130,
      type: "number",
      valueFormatter: (value) => {
        const numero = Number(value) || 0;
        const redondeado = Math.round(numero);
        return redondeado.toLocaleString();
      },
      cellClassName: "plazo-cell",
    },
    {
      field: "SMenorA30",
      headerName: "VENC < 30",
      width: 150,
      type: "number",
      valueFormatter: (value) => {
        const numero = Number(value) || 0;
        const redondeado = Math.round(numero);
        return redondeado.toLocaleString();
      },
    },
    {
      field: "SMayorA60",
      headerName: "VENC < 60",
      width: 150,
      type: "number",
      valueFormatter: (value) => {
        const numero = Number(value) || 0;
        const redondeado = Math.round(numero);
        return redondeado.toLocaleString();
      },
    },
    {
      field: "SMenorA60",
      headerName: "VENC > 60",
      width: 150,
      type: "number",
      valueFormatter: (value) => {
        const numero = Number(value) || 0;
        const redondeado = Math.round(numero);
        return redondeado.toLocaleString();
      },
    },
    {
      field: "PLAZO",
      headerName: "PLAZO",
      width: 130,
      type: "number",
      cellClassName: "plazo-cell",
    },
    { field: "VENDEDOR", headerName: "VENDEDOR", width: 160 },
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
        height: "100%",
        minHeight: "auto",
      }}
    >
      <DataGrid
        density="compact"
        rows={cargando ? [] : cartera || []}
        columns={columnsC}
        loading={cargando}
        getRowId={(row) => row.NUMDOC}
        pageSizeOptions={[10, 20, 30]}
        rowSelectionModel={selectedRows}
        initialState={{
          pagination: {
            paginationModel: { page: 0, pageSize: 10 },
          },
        }}
        slots={{
          noRowsOverlay: () => {
            if (cargando) {
              return (
                <Box
                  sx={{
                    height: "100%",
                    minHeight: "auto",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexDirection: "column",
                    gap: 2,
                  }}
                >
                  <CircularProgress size={40} />
                  <Typography variant="h6" sx={{ color: "#1976d2" }}>
                    Cargando cartera...
                  </Typography>
                </Box>
              );
            }
            if (errorCarga) {
              return (
                <Box
                  sx={{
                    height: "100%",
                    minHeight: "auto",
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
                  height: "100%",
                  minHeight: "auto",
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
          },
        }}
      />
    </Paper>
  );
};

export default CarteraGrid;
