"use client";

import { Conexion } from "@/conexion";
import Grid2 from "@mui/material/Grid2";
import { DataGrid, GridCloseIcon, GridToolbar } from "@mui/x-data-grid";
import Banner from "@/app/components/banner/Banner";
import { useCallback, useEffect, useState, useRef } from "react";
import {
  Box,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
  CircularProgress,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import Swal from "sweetalert2";

const columns = [
  { field: "ARTICULO", headerName: "COD", width: 130 },
  { field: "DESCRIPCION", headerName: "REFERENCIA", width: 700 },
  { field: "SUBLINEA", headerName: "SUBLINEA", width: 200 },
  {
    field: "TOTAL_DISP",
    headerName: "DISP",
    width: 130,
    valueFormatter: (value) => {
      const dispo = Number(value).toFixed(0);
      return `${parseFloat(dispo).toLocaleString()}`;
    },
    type: "number",
  },
  {
    field: "EXIST_REAL",
    headerName: "EXIST-REAL",
    width: 130,
    valueFormatter: (value) => {
      const existe = Number(value).toFixed(0);
      return `${parseFloat(existe).toLocaleString()}`;
    },
    type: "number",
  },
  {
    field: "PRECIO",
    headerName: "PRECIO",
    width: 130,
    valueFormatter: (value) => {
      const precio = Number(value).toFixed(0);
      return `${parseFloat(precio).toLocaleString()}`;
    },
    type: "number",
  },
  {
    field: "PORC_IMPUESTO",
    headerName: "%IVA",
    width: 100,
    valueFormatter: (value) => {
      const iva = Number(value).toFixed(1);
      return `${parseFloat(iva).toLocaleString()}`;
    },
    type: "number",
  },
  {
    field: "PRECIOMASIVA",
    headerName: "MASIVA",
    width: 130,
    valueFormatter: (value) => {
      const precio = Number(value).toFixed(0);
      return `${parseFloat(precio).toLocaleString()}`;
    },
    type: "number",
  },
  {
    field: "PORC_DCTO",
    headerName: "%DESC",
    width: 100,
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
  { field: "UNIDAD_EMPAQUE", headerName: "EMP", width: 100 },
];

const ProductosPorBodega = () => {
  const [bodega, setBodega] = useState("0");
  const [busqueda, setBusqueda] = useState("");
  const [terminoBusqueda, setTerminoBusqueda] = useState("");
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState(false);
  const [selectedRows, setSelectedRows] = useState([]);
  const [totalProductos, setTotalProductos] = useState(0);
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 12,
  });

  const inputRef = useRef(null);

  const obtenerProductosPaginados = async (page = 0, search = "") => {
    if (!bodega) return;
    setCargando(true);
    setErrorCarga(false);
    try {
      const skip = page * paginationModel.pageSize;
      const params = new URLSearchParams({
        skip: String(skip),
        limit: String(paginationModel.pageSize),
      });
      if (search.trim() !== "") {
        params.append("search", search);
      }

      const response = await fetch(
        `${Conexion.url}/productos/listar_paginacion/${bodega}?${params}`,
        {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        }
      );

      if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);

      const result = await response.json();

      let data = [];
      if (Array.isArray(result)) {
        data = result;
      } else if (result?.data && Array.isArray(result.data)) {
        data = result.data;
      } else if (result && typeof result === "object") {
        data = result.data || result;
        if (!Array.isArray(data)) data = [];
      }

      setProductos(data);

      if (data.length < paginationModel.pageSize) {
        setTotalProductos(skip + data.length);
      } else {
        setTotalProductos(skip + data.length + 1);
      }
    } catch (error) {
      console.error("❌ Error al cargar datos:", error);
      setErrorCarga(true);
      Swal.fire({
        title: "❌ Error al cargar los datos",
        text: "Por favor, revise su conexión e intente nuevamente.",
        icon: "error",
        confirmButtonColor: "#808080",
        focusConfirm: true,
        customClass: {
          container: "swal-top",
        },
      });
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    setPaginationModel((prev) => ({ ...prev, page: 0 }));
    setTerminoBusqueda("");
    setBusqueda("");
    obtenerProductosPaginados(0, "");
  }, [bodega]);

  useEffect(() => {
    if (paginationModel.page !== 0 || paginationModel.pageSize !== 12) {
      obtenerProductosPaginados(paginationModel.page, terminoBusqueda);
    }
  }, [paginationModel.page, paginationModel.pageSize]);

  useEffect(() => {
    if (!cargando && inputRef.current) {
      inputRef.current.focus();
    }
  }, [cargando]);

  const handleChange = (e) => {
    setBusqueda(e.target.value);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      realizarBusqueda();
    }
  };

  const realizarBusqueda = () => {
    setTerminoBusqueda(busqueda);
    setPaginationModel((prev) => ({ ...prev, page: 0 }));
    obtenerProductosPaginados(0, busqueda);
  };

  const handleClear = () => {
    setBusqueda("");
    setTerminoBusqueda("");
    setPaginationModel((prev) => ({ ...prev, page: 0 }));
    obtenerProductosPaginados(0, "");
    inputRef.current.focus();
  };

  const handleSelection = useCallback((selectionModel) => {
    setSelectedRows(selectionModel);
  }, []);

  const handlePaginationModelChange = (newModel) => {
    setPaginationModel(newModel);
  };

  const handleBodegaChange = (event) => {
    setBodega(event.target.value);
  };

  return (
    <>
      <Banner />

      <Box className="container">
        <Box>
          <Grid2
            container
            direction="column"
            sx={{ backgroundColor: "#ffffff", padding: 2 }}
          >
            {/* Primera fila: selector de bodega, botones y buscador */}
            <Grid2
              container
              spacing={2}
              alignItems="center"
              justifyContent="space-between"
              sx={{ mb: 1, width: "100%" }}
            >
              {/* Selector de bodega (izquierda) */}
              <Grid2
                xs={12}
                md={3}
                sx={{ flexGrow: 1 }}
              >
                <FormControl
                  fullWidth
                  variant="outlined"
                  size="small"
                >
                  <InputLabel id="bodega-select-label">Bodega</InputLabel>
                  <Select
                    labelId="bodega-select-label"
                    value={bodega}
                    onChange={handleBodegaChange}
                    label="Bodega"
                    disabled={cargando}
                  >
                    {[1, 2].map((num) => (
                      <MenuItem
                        key={num}
                        value={num.toString()}
                      >
                        Bodega {num}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid2>

              {/* Botones (centro-derecha) */}
              <Grid2
                xs={12}
                md={4}
                sx={{ flexGrow: 1 }}
              >
                <Grid2
                  container
                  spacing={2}
                  justifyContent="flex-end"
                >
                  <Grid2
                    xs={6}
                    sm={6}
                  >
                    <Button
                      title="Actualizar tabla productos"
                      aria-label="Actualizar tabla productos"
                      variant="outlined"
                      fullWidth
                      onClick={() =>
                        obtenerProductosPaginados(
                          paginationModel.page,
                          terminoBusqueda
                        )
                      }
                      disabled={cargando}
                      sx={{
                        color: "#1976d2",
                        borderColor: "#1976d2",
                        "&:hover": {
                          bgcolor: "#1976d222",
                          borderColor: "#115293",
                          color: "#115293",
                        },
                        whiteSpace: "normal",
                        wordBreak: "break-word",
                      }}
                    >
                      {cargando ? "Cargando..." : "Actualizar"}
                    </Button>
                  </Grid2>
                  <Grid2
                    xs={6}
                    sm={6}
                  ></Grid2>
                </Grid2>
              </Grid2>

              {/* Buscador (derecha) */}
              <Grid2
                xs={12}
                md={4}
                sx={{ flexGrow: 1 }}
              >
                <TextField
                  variant="outlined"
                  label="Buscar... (Enter para buscar)"
                  value={busqueda}
                  onChange={handleChange}
                  onKeyDown={handleKeyDown}
                  fullWidth
                  autoFocus
                  disabled={cargando}
                  inputRef={inputRef}
                  size="small"
                  InputProps={{
                    endAdornment: busqueda && !cargando && (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label="Limpiar búsqueda"
                          onClick={handleClear}
                          edge="end"
                        >
                          <GridCloseIcon />
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid2>
            </Grid2>

            {/* Segunda fila: título debajo del selector */}
            <Grid2
              xs={12}
              sx={{ mb: 2 }}
            >
              <Typography
                variant="h5"
                component="h2"
                sx={{ fontWeight: "bold" }}
              >
                PRODUCTOS BODEGA {bodega}
              </Typography>
            </Grid2>

            {/* Tabla */}
            <Grid2
              xs={12}
              sx={{ flexGrow: 1, marginBottom: 2, width: "100%" }}
            >
              <Box sx={{ width: "100%" }}>
                <DataGrid
                  rows={cargando ? [] : productos}
                  columns={columns}
                  loading={cargando}
                  getRowId={(row) => row.ARTICULO}
                  paginationMode="server"
                  rowCount={totalProductos}
                  paginationModel={paginationModel}
                  onPaginationModelChange={handlePaginationModelChange}
                  pageSizeOptions={[12, 20, 30]}
                  onRowSelectionModelChange={handleSelection}
                  rowSelectionModel={selectedRows}
                  sx={{
                    "& .MuiDataGrid-columnHeaderTitle": {
                      fontWeight: "bold",
                    },
                    "& .MuiDataGrid-virtualScroller": {
                      overflow: "hidden !important",
                    },
                    "& .MuiDataGrid-root": {
                      display: "flex",
                      flexDirection: "column",
                    },
                  }}
                  slots={{
                    toolbar: GridToolbar,
                    noRowsOverlay: () => {
                      if (cargando) {
                        return (
                          <Box
                            sx={{
                              height: "400px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              flexDirection: "column",
                              gap: 2,
                            }}
                          >
                            <CircularProgress size={40} />
                            <Typography
                              variant="h6"
                              sx={{ color: "#1976d2" }}
                            >
                              Cargando productos...
                            </Typography>
                          </Box>
                        );
                      }
                      if (errorCarga) {
                        return (
                          <Box
                            sx={{
                              height: "400px",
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
                            height: "400px",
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
                  autoHeight
                  disableVirtualization={true}
                />
              </Box>
            </Grid2>
          </Grid2>
        </Box>
      </Box>
    </>
  );
};

export default ProductosPorBodega;
