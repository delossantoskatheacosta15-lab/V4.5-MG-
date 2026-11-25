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
  Tooltip,
} from "@mui/material";
import Swal from "sweetalert2";
import { useRouter } from "next/navigation"; // 👈 NUEVO: para navegación
import CloseIcon from "@mui/icons-material/Close"; // 👈 NUEVO: ícono de la X

const columns = [
  { field: "PEDIDO", headerName: "N° PEDIDO", width: 180 },
  {
    field: "FECHA_PEDIDO",
    headerName: "FECHA",
    width: 200,
    valueFormatter: (value) => {
      if (!value) return "";
      const fecha = new Date(value);
      return fecha.toLocaleDateString("es-CO", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      });
    },
  },
  { field: "ESTADO", headerName: "ESTADO", width: 130 },
];

const PedidosSinArticulosMovil = () => {
  const router = useRouter(); // 👈 NUEVO: hook de navegación

  const [busqueda, setBusqueda] = useState("");
  const [pedidos, setPedidos] = useState([]);
  const [pedidosFiltrados, setPedidosFiltrados] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState(false);
  const [selectedRows, setSelectedRows] = useState([]);

  const inputRef = useRef(null);

  const obtenerPedidos = async () => {
    setCargando(true);
    setErrorCarga(false);
    try {
      const response = await fetch(
        `${Conexion.url}/pedidos/informes/auditoria_pedidos_sin_articulos_movil`,
        {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        }
      );

      if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);

      const result = await response.json();

      // Asegurar que siempre obtenemos un array
      let data = [];
      if (Array.isArray(result)) {
        data = result;
      } else if (result?.data && Array.isArray(result.data)) {
        data = result.data;
      } else if (result && typeof result === "object") {
        // Busca cualquier propiedad que sea un array (ej. { pedidos: [...] })
        const possibleArray = Object.values(result).find(Array.isArray);
        data = possibleArray || [];
      } else {
        data = [];
      }

      setPedidos(data);
      setPedidosFiltrados(data);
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

  // Carga inicial
  useEffect(() => {
    obtenerPedidos();
  }, []);

  // Enfocar input después de cargar
  useEffect(() => {
    if (!cargando && inputRef.current) {
      inputRef.current.focus();
    }
  }, [cargando]);

  // Filtrado local (insensible a mayúsculas y tildes)
  useEffect(() => {
    if (!busqueda.trim()) {
      setPedidosFiltrados(pedidos);
      return;
    }

    const termino = busqueda
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    const filtrados = pedidos.filter((pedido) => {
      return Object.values(pedido).some((valor) => {
        if (valor === null || valor === undefined) return false;
        const texto = String(valor)
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "");
        return texto.includes(termino);
      });
    });
    setPedidosFiltrados(filtrados);
  }, [busqueda, pedidos]);

  const handleChange = (e) => {
    setBusqueda(e.target.value);
  };

  const handleClear = () => {
    setBusqueda("");
    inputRef.current.focus();
  };

  const handleSelection = useCallback((selectionModel) => {
    setSelectedRows(selectionModel);
  }, []);

  // Determina el contenido del overlay según el estado
  const getOverlayContent = () => {
    if (cargando) {
      return {
        mensaje: "Cargando pedidos...",
        color: "#000000",
        icono: <CircularProgress size={40} />,
      };
    }
    if (errorCarga) {
      return {
        mensaje: "Error de conexión. No se cargaron los datos",
        color: "#ff0000",
        icono: null,
      };
    }
    // Si la API respondió con un array vacío (no hay pedidos sin artículos)
    if (pedidos.length === 0) {
      return {
        mensaje: " Actualmente todo está OK",
        color: "#000000",
        icono: null,
      };
    }
    // Si hay pedidos pero el filtro no encontró coincidencias
    if (pedidosFiltrados.length === 0) {
      return {
        mensaje: "No se encontraron resultados",
        color: "#ff0000",
        icono: null,
      };
    }
    // Hay filas que mostrar → no se necesita overlay
    return null;
  };

  const overlay = getOverlayContent();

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
            <Grid2
              container
              spacing={2}
              alignItems="center"
              justifyContent="space-between"
              sx={{ mb: 2, width: "100%" }}
            >
              {/* Bloque 1: Título */}
              <Grid2
                xs={12}
                md={4}
                sx={{ flexGrow: 1 }}
              >
                <h2 style={{ margin: 0, overflow: "hidden" }}>
                  <strong>PEDIDOS SIN ARTÍCULOS (MÓVIL)</strong>
                </h2>
              </Grid2>

              {/* Bloque 2: Botones */}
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
                      title="Actualizar tabla"
                      aria-label="Actualizar tabla"
                      variant="outlined"
                      fullWidth
                      onClick={obtenerPedidos}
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

                  {/* 👇 BOTÓN DE LA "X" AGREGADO */}
                  <Grid2
                    xs={6}
                    sm={6}
                    sx={{ display: "flex", justifyContent: "flex-end" }}
                  >
                    <Tooltip title="Informes y procesos">
                      <IconButton
                        onClick={() => router.push("/start?abrirModal=guias")}
                        sx={{
                          color: "#b60c0c",
                          "&:hover": {
                            backgroundColor: "rgba(182, 15, 15, 0.747)",
                            transform: "scale(1.1)",
                          },
                          transition: "all 0.2s ease",
                        }}
                        size="small"
                      >
                        <CloseIcon />
                      </IconButton>
                    </Tooltip>
                  </Grid2>
                </Grid2>
              </Grid2>

              {/* Bloque 3: Buscador */}
              <Grid2
                xs={12}
                md={4}
                sx={{ flexGrow: 1 }}
              >
                <TextField
                  variant="outlined"
                  label="Buscar..."
                  value={busqueda}
                  onChange={handleChange}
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

            <Grid2
              xs={12}
              sx={{ flexGrow: 1, marginBottom: 2, width: "100%" }}
            >
              {/* Contenedor con altura mínima para garantizar visibilidad del overlay */}
              <Box sx={{ width: "100%", minHeight: "400px" }}>
                <DataGrid
                  rows={cargando ? [] : pedidosFiltrados}
                  columns={columns}
                  loading={cargando}
                  getRowId={(row) => row.PEDIDO || `${row.FECHA_PEDIDO}`}
                  initialState={{
                    pagination: {
                      paginationModel: { page: 0, pageSize: 12 },
                    },
                  }}
                  pageSizeOptions={[12, 20, 30]}
                  onRowSelectionModelChange={handleSelection}
                  rowSelectionModel={selectedRows}
                  sx={{
                    "& .MuiDataGrid-columnHeaderTitle": {
                      fontWeight: "bold",
                    },
                    "& .MuiDataGrid-root": {
                      display: "flex",
                      flexDirection: "column",
                    },
                  }}
                  slots={{
                    toolbar: GridToolbar,
                    loadingOverlay: () => (
                      <Box
                        sx={{
                          height: "100%",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexDirection: "column",
                          gap: 2,
                          bgcolor: "rgba(255,255,255,0.8)",
                        }}
                      >
                        <CircularProgress size={40} />
                        <Typography
                          variant="h6"
                          sx={{ color: "#1976d2" }}
                        >
                          Cargando pedidos...
                        </Typography>
                      </Box>
                    ),
                    noRowsOverlay: () => {
                      if (!overlay) return null;
                      return (
                        <Box
                          sx={{
                            height: "100%",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexDirection: "column",
                            gap: 2,
                          }}
                        >
                          {overlay.icono}
                          <Typography
                            variant="h6"
                            sx={{ color: overlay.color, fontWeight: "bold" }}
                          >
                            {overlay.mensaje}
                          </Typography>
                        </Box>
                      );
                    },
                  }}
                />
              </Box>
            </Grid2>
          </Grid2>
        </Box>
      </Box>
    </>
  );
};

export default PedidosSinArticulosMovil;
