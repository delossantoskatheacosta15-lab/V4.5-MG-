"use client";

import Link from "next/link";
import { Conexion } from "@/conexion";
import Grid2 from "@mui/material/Grid";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/authContext";
import Banner from "@/app/components/banner/Banner";
import BotonExcel from "../../hooks/useExportoExcel";
import { GridCloseIcon, GridToolbar } from "@mui/x-data-grid";
import DataGrid from "@/app/components/tablas/DataGridRecordado";
import useEstadoRecordado from "@/app/hooks/useEstadoRecordado";
import { esES } from "@mui/x-data-grid/locales";
import { useCallback, useEffect, useState, useRef, useMemo } from "react";
import {
  Box,
  Button,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
  useMediaQuery,
  LinearProgress,
  Paper,
  Menu,
  MenuItem,
  Chip,
} from "@mui/material";
import FilterAltIcon from "@mui/icons-material/FilterAlt";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import Swal from "sweetalert2";
import { useSearchParams } from "next/navigation";
import { modeloSeleccion } from "@/app/utils/seleccionGrid";
import { ordenarPorFechaDesc } from "@/app/utils/ordenarPorFecha";

const quitarTildes = (texto) =>
  texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

const fDate = (value) => {
  if (!value) return "";

  let date;
  if (typeof value === "string") {
    const hasTZ = /Z$|[+-]\d{2}:\d{2}$/.test(value);
    if (hasTZ) {
      date = new Date(value);
    } else {
      const [year, month, day, hour, minute, second] = value
        .match(/(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})/)
        .slice(1)
        .map(Number);

      date = new Date(year, month - 1, day, hour, minute, second);
    }
  } else {
    date = new Date(value);
  }
  const fecha = date.toLocaleDateString("es-ES", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
  const hora = date.toLocaleTimeString("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  return `${fecha} ${hora}`;
};

const columns = [
  {
    field: "FECHA_PEDIDO",
    headerName: "FECHA",
    width: 170,
    renderCell: (params) => fDate(params.value),
  },
  { field: "PEDIDO", headerName: "PEDIDO", width: 160 },
  { field: "ESTADO", headerName: "ESTADO", width: 100 },
  { field: "CLIENTE", headerName: "NIT", width: 120 },
  { field: "NOMBRE_RAZON", headerName: "CLIENTE", width: 400 },
  { field: "VENDEDOR", headerName: "VEND", width: 120 },
  {
    field: "TOTAL_A_FACTURAR",
    headerName: "A FACT",
    width: 130,
    valueFormatter: (value) => {
      const precioRedondeado = Number(value).toFixed(0);
      return `${parseFloat(precioRedondeado).toLocaleString("es-CO", { useGrouping: "always" })}`;
    },
    align: "right",
  },
  { field: "IMPRESO", headerName: "IMP", width: 110 },
  {
    field: "AUTORIZADONOM",
    headerName: "AUTORIZADO",
    width: 180,
    renderCell: (params) => {
      const AUTORIZADONOM = params.row.AUTORIZADONOM;
      const cellStyle = {
        color:
          AUTORIZADONOM === "APROBADO"
            ? "#008000"
            : AUTORIZADONOM === "RETENIDO"
              ? "#ff0000"
              : "#000000",
        backgroundColor: "transparent",
        display: "flex",
        alignItems: "center",
        height: "100%",
      };
      return <Typography style={cellStyle}>{AUTORIZADONOM}</Typography>;
    },
  },
  { field: "U_COMPESPECIAL", headerName: "ESPECIAL", width: 150 },
  { field: "COMENTARIO_CXC", headerName: "AUT. SISTEMA", width: 200 },
  { field: "U_EDITADOPOR", headerName: "USUARIO MG", width: 170 },
  { field: "DEPTO", headerName: "DEPARTAMENTO", width: 190 },
  { field: "CIUDAD", headerName: "CIUDAD", width: 160 },
];

// Nombre que se muestra en el botón "Buscar en:"
const NOMBRES_FILTRO = {
  todo: "Todo",
  pedido: "Pedido",
  NIT: "NIT",
  cliente: "Cliente",
  vendedor: "Vendedor",
  ciudad: "Ciudad",
  especial: "Especial",
  aut_sistema: "Aut. Sistema",
  aut_nombre: "Autorizado",
};

const Pedidos = () => {
  const router = useRouter();
  const { setPedido } = useAuth();
  // Búsqueda y filtro se recuerdan al entrar a un pedido y volver
  const [busqueda, setBusqueda] = useEstadoRecordado("busqueda", "");
  const [filtroCampo, setFiltroCampo] = useEstadoRecordado("filtroCampo", "todo");
  const [filterAnchorEl, setFilterAnchorEl] = useState(null);
  const [allOrders, setAllOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState(false);
  const [selectedRows, setSelectedRows] = useState([]);
  const isSmallScreen = useMediaQuery("(max-width: 600px)");
  const inputRef = useRef(null);
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 12,
  });
  const abortControllerRef = useRef(null);
  const loadingRef = useRef(false);
  const mountedRef = useRef(false);
  const [initialParamsProcessed, setInitialParamsProcessed] = useState(false);
  const searchParams = useSearchParams();

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      abortControllerRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    const filtroParam = searchParams.get("filtro");
    const busquedaParam = searchParams.get("busqueda");
    if (filtroParam) setFiltroCampo(filtroParam);
    if (busquedaParam) setBusqueda(busquedaParam);
    setInitialParamsProcessed(true);
  }, [searchParams]);

  // Crear Pedido ya no guarda borrador: limpiar los que quedaron de antes
  useEffect(() => {
    localStorage.removeItem("pedidoEnProgreso");
  }, []);

  const loadBlock = useCallback(async (skip, replace = false) => {
    if (loadingRef.current) {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    }

    const abortController = new AbortController();
    abortControllerRef.current = abortController;
    loadingRef.current = true;
    setCargando(true);
    setErrorCarga(false);

    try {
      const params = new URLSearchParams({
        skip: String(skip),
        limit: "1000",
      });

      const url = `${Conexion.url}/pedidos/listar_paginacion?${params}`;
      const response = await fetch(url, {
        signal: abortController.signal,
        headers: { "Content-Type": "application/json" },
      });

      if (!response.ok) {
        throw new Error(`Error HTTP: ${response.status}`);
      }

      const data = await response.json();

      let nuevosPedidos = [];
      if (Array.isArray(data)) {
        nuevosPedidos = data;
      } else if (data.data && Array.isArray(data.data)) {
        nuevosPedidos = data.data;
      } else {
        nuevosPedidos = data.data || data;
      }

      setAllOrders((prev) => {
        const nuevos = replace ? nuevosPedidos : [...prev, ...nuevosPedidos];
        return nuevos;
      });

      if (data.total) {
        setTotalRecords(data.total);
      } else {
        const totalEstimado =
          nuevosPedidos.length < 1000
            ? skip + nuevosPedidos.length
            : skip + 1000 + 1;
        setTotalRecords((prev) =>
          prev > totalEstimado ? prev : totalEstimado,
        );
      }

      setErrorCarga(false);
    } catch (error) {
      if (error.name === "AbortError") {
        console.log("Petición abortada");
        return;
      }
      console.error("Error al cargar datos:", error);
      setErrorCarga(true);
      Swal.fire({
        title: "Error al cargar los datos",
        text: "Por favor, revise su conexión e intente nuevamente.",
        icon: "error",
        confirmButtonColor: "#808080",
        focusConfirm: true,
      });
    } finally {
      setCargando(false);
      loadingRef.current = false;
      abortControllerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (initialParamsProcessed) {
      loadBlock(0, true);
    }
  }, [loadBlock, initialParamsProcessed]);

  useEffect(() => {
    if (!cargando && inputRef.current) {
      inputRef.current.focus();
    }
  }, [cargando]);

  const datosFiltrados = useMemo(() => {
    if (!busqueda.trim()) return allOrders;

    const termino = quitarTildes(busqueda.toLowerCase());
    const resultados = allOrders.filter((pedido) => {
      const campoIncluye = (valor) => {
        if (!valor) return false;
        const valorProcesado = quitarTildes(valor.toString().toLowerCase());
        const incluye = valorProcesado.includes(termino);
        if (incluye) {
        }
        return incluye;
      };

      switch (filtroCampo) {
        case "pedido":
          return campoIncluye(pedido.PEDIDO);
        case "NIT":
          return campoIncluye(pedido.CLIENTE);
        case "cliente":
          return campoIncluye(pedido.NOMBRE_RAZON);
        case "vendedor":
          return campoIncluye(pedido.VENDEDOR);
        case "ciudad":
          return campoIncluye(pedido.CIUDAD);
        case "especial":
          return campoIncluye(pedido.U_COMPESPECIAL);
        case "aut_sistema":
          return campoIncluye(pedido.COMENTARIO_CXC);
        case "aut_nombre":
          return campoIncluye(pedido.AUTORIZADONOM);
        case "todo":
        default:
          return (
            campoIncluye(pedido.PEDIDO) ||
            campoIncluye(pedido.NOMBRE_RAZON) ||
            campoIncluye(pedido.CLIENTE) ||
            campoIncluye(pedido.VENDEDOR) ||
            campoIncluye(pedido.CIUDAD) ||
            campoIncluye(pedido.U_COMPESPECIAL) ||
            campoIncluye(pedido.COMENTARIO_CXC) ||
            campoIncluye(pedido.AUTORIZADONOM) ||
            campoIncluye(pedido.ESTADO) ||
            campoIncluye(pedido.DEPTO)
          );
      }
    });
    return resultados;
  }, [busqueda, filtroCampo, allOrders]);

  useEffect(() => {
    setFilteredOrders(datosFiltrados);
  }, [datosFiltrados]);

  // Volver a la primera página solo cuando el usuario cambia la búsqueda
  // (no cada vez que llegan más pedidos, para no perder la página recordada)
  const irAPrimeraPagina = () =>
    setPaginationModel((prev) => ({ ...prev, page: 0 }));

  const handleBusquedaChange = (e) => {
    setBusqueda(e.target.value);
    irAPrimeraPagina();
  };

  const handleFilterClick = (event) => {
    setFilterAnchorEl(event.currentTarget);
  };

  const handleFilterClose = (campo) => {
    if (campo) {
      setFiltroCampo(campo);
      irAPrimeraPagina();
    }
    setFilterAnchorEl(null);
  };

  const handleClearBusqueda = () => {
    setBusqueda("");
    irAPrimeraPagina();
    inputRef.current?.focus();
  };

  const handlePaginationModelChange = (newModel) => {
    // DataGrid puede emitir el modelo inicial durante su montaje.
    // Evita actualizar el estado del padre antes de que la página esté montada.
    if (!mountedRef.current) return;
    setPaginationModel(newModel);

    const lastIndexNeeded = (newModel.page + 1) * newModel.pageSize - 1;
    if (
      lastIndexNeeded >= allOrders.length &&
      allOrders.length < totalRecords &&
      !loadingRef.current
    ) {
      loadBlock(allOrders.length, false);
    }
  };

  const handleSelection = useCallback(
    async (selectionModel) => {
      // DataGrid puede emitir un cambio de selección mientras se está montando.
      // En ese momento no actualizamos estado ni iniciamos la carga del pedido.
      if (!mountedRef.current) return;

      setSelectedRows(selectionModel);
      if (selectionModel.length > 0) {
        const pedidoSeleccionado = allOrders.find(
          (elemento) => elemento.PEDIDO?.toString() === selectionModel[0],
        );

        if (pedidoSeleccionado) {
          try {
            Swal.fire({
              title: "Cargando detalles del pedido...",
              allowOutsideClick: false,
              didOpen: () => {
                Swal.showLoading();
              },
            });

            const response = await fetch(
              `${Conexion.url}/pedidos/encabezado/${pedidoSeleccionado.PEDIDO}`,
            );

            // El usuario pudo salir de esta pantalla mientras respondía el servidor.
            if (!mountedRef.current) {
              Swal.close();
              return;
            }

            if (response.ok) {
              const encabezadoCompleto = await response.json();
              if (!mountedRef.current) {
                Swal.close();
                return;
              }
              const pedidoCompleto = {
                ...pedidoSeleccionado,
                ...encabezadoCompleto,
                // ... resto del código ...
              };
              localStorage.setItem(
                "pedidoTemp",
                JSON.stringify([pedidoCompleto]),
              );
              setPedido([pedidoCompleto]);
              Swal.close();

              // --- NUEVO: incluir filtro y búsqueda en los parámetros ---
              const urlParams = new URLSearchParams({
                pedidoId: pedidoSeleccionado.PEDIDO || "",
                from: "pedidosList",
                filtro: filtroCampo, // <-- filtro actual
                busqueda: busqueda, // <-- texto de búsqueda actual
              }).toString();

              router.push(`/start/pedidos/pedidosC?${urlParams}`);
            } else {
              // ... manejo de error ...
              const urlParams = new URLSearchParams({
                pedidoId: pedidoSeleccionado.PEDIDO || "",
                from: "pedidosList",
                filtro: filtroCampo,
                busqueda: busqueda,
              }).toString();
              router.push(`/start/pedidos/pedidosC?${urlParams}`);
            }
          } catch (error) {
            console.error("Error cargando encabezado:", error);
            Swal.close();
            const urlParams = new URLSearchParams({
              pedidoId: pedidoSeleccionado.PEDIDO || "",
              from: "pedidosList",
              filtro: filtroCampo,
              busqueda: busqueda,
            }).toString();
            router.push(`/start/pedidos/pedidosC?${urlParams}`);
          }
        }
      }
    },
    [router, setPedido, allOrders, filtroCampo, busqueda], // <-- agregar dependencias
  );

  // Solo el número de pedido abre el pedido (clic en el resto de la fila no hace nada)
  const columnas = useMemo(
    () =>
      columns.map((col) =>
        col.field !== "PEDIDO"
          ? col
          : {
              ...col,
              renderCell: (params) => (
                <Link
                  href={`/start/pedidos/pedidosC?pedidoId=${encodeURIComponent(params.value ?? "")}`}
                  onClick={(e) => {
                    // Ctrl/Cmd + clic: abrir en otra pestaña como un enlace normal
                    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
                    e.preventDefault();
                    e.stopPropagation();
                    handleSelection([String(params.value)]);
                  }}
                  style={{ color: "#00796b", fontWeight: 600, textDecoration: "underline" }}
                >
                  {params.value}
                </Link>
              ),
            },
      ),
    [handleSelection],
  );

  const handleNuevoPedido = () => {
    localStorage.removeItem("clienteTemp");
    localStorage.removeItem("cotizacionTemp");
    localStorage.removeItem("selectedArticles");
    localStorage.removeItem("cotizacionEnEdicion");
    router.push("/start/pedidos/crearPedido");
  };

  const handleActualizar = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setAllOrders([]);
    setFilteredOrders([]);
    setTotalRecords(0);
    setPaginationModel((prev) => ({ ...prev, page: 0 }));
    setBusqueda("");
    setFiltroCampo("todo");
    loadBlock(0, true);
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
            <Paper
              elevation={1}
              sx={{
                p: 2,
                mb: 2,
                display: "flex",
                alignItems: "center",
                gap: 2,
                flexWrap: "wrap",
              }}
            >
              <Box
                sx={{ display: "flex", alignItems: "center", flex: 1, gap: 1 }}
              >
                <TextField
                  placeholder="Buscar pedidos..."
                  variant="outlined"
                  size="small"
                  value={busqueda}
                  onChange={handleBusquedaChange}
                  inputRef={inputRef}
                  sx={{ flex: 1 }}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          {/* Botón con texto para que se entienda que es un filtro */}
                          <Button
                            onClick={handleFilterClick}
                            size="small"
                            title="Escoger en qué campo buscar"
                            aria-label="Escoger en qué campo buscar"
                            startIcon={<FilterAltIcon fontSize="small" />}
                            endIcon={<ArrowDropDownIcon />}
                            sx={{
                              ml: -1,
                              mr: 0.5,
                              textTransform: "none",
                              fontWeight: 600,
                              whiteSpace: "nowrap",
                              color: filtroCampo !== "todo" ? "primary.main" : "#D33",
                              borderRight: "1px solid rgba(0,0,0,0.15)",
                              borderRadius: 0,
                            }}
                          >
                            Buscar en: {NOMBRES_FILTRO[filtroCampo] || "Todo"}
                          </Button>
                        </InputAdornment>
                      ),
                      endAdornment: busqueda && (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={handleClearBusqueda}
                            edge="end"
                            size="small"
                            aria-label="Limpiar búsqueda"
                          >
                            <GridCloseIcon fontSize="small" />
                          </IconButton>
                        </InputAdornment>
                      ),
                    }
                  }}
                />
                <Menu
                  anchorEl={filterAnchorEl}
                  open={Boolean(filterAnchorEl)}
                  onClose={() => handleFilterClose()}
                >
                  <MenuItem
                    onClick={() => handleFilterClose("todo")}
                    selected={filtroCampo === "todo"}
                  >
                    Todo
                  </MenuItem>
                  <MenuItem
                    onClick={() => handleFilterClose("pedido")}
                    selected={filtroCampo === "pedido"}
                  >
                    Pedido
                  </MenuItem>
                  <MenuItem
                    onClick={() => handleFilterClose("NIT")}
                    selected={filtroCampo === "NIT"}
                  >
                    NIT
                  </MenuItem>
                  <MenuItem
                    onClick={() => handleFilterClose("cliente")}
                    selected={filtroCampo === "cliente"}
                  >
                    Cliente
                  </MenuItem>
                  <MenuItem
                    onClick={() => handleFilterClose("vendedor")}
                    selected={filtroCampo === "vendedor"}
                  >
                    Vendedor
                  </MenuItem>
                  <MenuItem
                    onClick={() => handleFilterClose("ciudad")}
                    selected={filtroCampo === "ciudad"}
                  >
                    Ciudad
                  </MenuItem>
                  <MenuItem
                    onClick={() => handleFilterClose("especial")}
                    selected={filtroCampo === "especial"}
                  >
                    Especial
                  </MenuItem>
                  <MenuItem
                    onClick={() => handleFilterClose("aut_sistema")}
                    selected={filtroCampo === "aut_sistema"}
                  >
                    Aut. Sistema
                  </MenuItem>
                  <MenuItem
                    onClick={() => handleFilterClose("aut_nombre")}
                    selected={filtroCampo === "aut_nombre"}
                  >
                    Autorizado
                  </MenuItem>
                </Menu>

                {filtroCampo !== "todo" && (
                  <Chip
                    label={`Filtrando por: ${
                      filtroCampo === "pedido"
                        ? "Pedido"
                        : filtroCampo === "NIT"
                          ? "NIT"
                          : filtroCampo === "cliente"
                            ? "Cliente"
                            : filtroCampo === "vendedor"
                              ? "Vendedor"
                              : filtroCampo === "ciudad"
                                ? "Ciudad"
                                : filtroCampo === "especial"
                                  ? "Especial"
                                  : filtroCampo === "aut_sistema"
                                    ? "Aut. Sistema"
                                    : "Autorizado"
                    }`}
                    size="small"
                    onDelete={() => setFiltroCampo("todo")}
                    sx={{ ml: 1 }}
                  />
                )}
              </Box>
            </Paper>
            <Grid2
              container
              spacing={2}
              sx={{
                alignItems: "center",
                justifyContent: "space-between",
                mb: 2,
                width: "100%"
              }}>
              <Grid2 sx={{ flexGrow: 1 }}>
                <h2 style={{ margin: 0, overflow: "hidden" }}>
                  <strong>PEDIDOS</strong>
                </h2>
              </Grid2>

              <Grid2 sx={{ flexGrow: 1 }}>
                <Grid2 container spacing={2} sx={{
                  justifyContent: "flex-end"
                }}>
                  <Grid2>
                    <Button
                      title="Actualizar tabla pedidos"
                      variant="outlined"
                      fullWidth
                      onClick={handleActualizar}
                      disabled={cargando}
                      sx={{
                        color: "#1976d2",
                        borderColor: "#1976d2",
                        "&:hover": {
                          backgroundColor: "#1976d222",
                          borderColor: "#115293",
                          color: "#115293",
                        },
                      }}
                    >
                      {cargando ? "Cargando..." : "Actualizar"}
                    </Button>
                  </Grid2>
                  <Grid2>
                    <Button
                      title="Crear nuevo pedido"
                      variant="outlined"
                      fullWidth
                      onClick={handleNuevoPedido}
                      disabled={cargando}
                    >
                      Nuevo
                    </Button>
                  </Grid2>
                  <Grid2>
                    <BotonExcel datos={filteredOrders} disabled={cargando} />
                  </Grid2>
                </Grid2>
              </Grid2>
            </Grid2>
            <Grid2 sx={{ flexGrow: 1, marginBottom: 2, width: "100%" }}>
              <Box sx={{ width: "100%" }}>
                <DataGrid
                  rows={
                    cargando && filteredOrders.length === 0
                      ? []
                      : ordenarPorFechaDesc(filteredOrders, "FECHA_PEDIDO")
                  }
                  columns={columnas}
                  localeText={esES.components.MuiDataGrid.defaultProps.localeText}
                  loading={cargando && filteredOrders.length === 0}
                  paginationModel={paginationModel}
                  onPaginationModelChange={handlePaginationModelChange}
                  pageSizeOptions={[12, 20, 30]}
                  paginationMode="client"
                  disableRowSelectionOnClick
                  rowSelectionModel={modeloSeleccion(selectedRows)}
                  getRowId={(row) => row.PEDIDO}
                  sx={{
                    "& .MuiDataGrid-columnHeaderTitle": {
                      fontWeight: "bold",
                    },
                    "& .MuiDataGrid-virtualScroller": {
                      overflow: "hidden !important",
                    },
                    // --- MEJORA: Borde de color en filas interactivas ---
                    // La fila ya no se abre con clic: solo el enlace del pedido
                    "& .MuiDataGrid-row:hover": {
                      backgroundColor: "rgba(25, 118, 210, 0.04)",
                    },
                  }}
                  slots={{
                    toolbar: GridToolbar,
                    noRowsOverlay: () => {
                      if (cargando && filteredOrders.length === 0) {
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
                            <LinearProgress
                              sx={{
                                width: 240,
                                maxWidth: "70%",
                                height: 5,
                                borderRadius: 4,
                                bgcolor: "#e0f2f1",
                                "& .MuiLinearProgress-bar": {
                                  bgcolor: "#008577",
                                  borderRadius: 4,
                                },
                              }}
                            />
                            <Typography variant="body1" sx={{ color: "#546e7a" }}>
                              Cargando pedidos...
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
                  showToolbar />
                {cargando && filteredOrders.length > 0 && (
                  <Box sx={{ px: 2, py: 1.5 }}>
                    <LinearProgress
                      sx={{
                        height: 3,
                        borderRadius: 3,
                        bgcolor: "#e0f2f1",
                        "& .MuiLinearProgress-bar": {
                          bgcolor: "#008577",
                          borderRadius: 3,
                        },
                      }}
                    />
                    <Typography
                      variant="caption"
                      sx={{ display: "block", textAlign: "center", mt: 0.75, color: "#546e7a" }}
                    >
                      Cargando más pedidos...
                    </Typography>
                  </Box>
                )}
              </Box>
            </Grid2>
          </Grid2>
        </Box>
      </Box>
    </>
  );
};

export default Pedidos;
