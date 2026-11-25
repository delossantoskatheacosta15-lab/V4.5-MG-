"use client";

import Swal from "sweetalert2";
import PropTypes from "prop-types";
import { Conexion } from "@/conexion";
import Grid from "@mui/material/Grid2";
import { useRef, useState } from "react";
import { DataGrid, GridClearIcon } from "@mui/x-data-grid";
import CheckIcon from "@mui/icons-material/Check";
import Banner from "@/app/components/banner/Banner";
import BotonExcel from "@/app/hooks/useExportoExcel";
import {
  Autocomplete,
  Box,
  IconButton,
  Tab,
  Tabs,
  TextField,
  useMediaQuery,
  useTheme,
  LinearProgress,
  Typography,
  InputAdornment,
} from "@mui/material";

function CustomTabPanel(props) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 0 }}>{children}</Box>}
    </div>
  );
}

CustomTabPanel.propTypes = {
  children: PropTypes.node,
  index: PropTypes.number.isRequired,
  value: PropTypes.number.isRequired,
};

function a11yProps(index) {
  return {
    id: `simple-tab-${index}`,
    "aria-controls": `simple-tabpanel-${index}`,
  };
}

const fDate = (dateString) => {
  const options = {
    year: "numeric",
    month: "short",
    day: "numeric",
  };
  return new Date(dateString).toLocaleDateString("es-ES", options);
};

const columns = [
  { field: "ARTICULO", headerName: "COD", width: 130 },
  { field: "DESCRIPCION", headerName: "REFERENCIA", width: 700 },
  { field: "SUBLINEA", headerName: "SUBLINEA", width: 200 },
  {
    field: "TOTAL_DISP",
    headerName: "DISP-MG",
    width: 130,
    valueFormatter: (value) => {
      const disponible = Number(value).toFixed(0);
      return `${parseFloat(disponible).toLocaleString()}`;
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
    headerName: "IVA",
    width: 100,
    valueFormatter: (value) => {
      const impuesto = Number(value).toFixed(1);
      return `${parseFloat(impuesto).toLocaleString()}`;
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
    headerName: "D1",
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
  { field: "UNIDAD_EMPAQUE", headerName: "EMP", width: 110 },
];

const columnsP = [
  {
    field: "FECHA",
    headerName: "FECHA",
    width: 180,
    renderCell: (params) => fDate(params.value),
  },
  { field: "CLIENTE", headerName: "CLIENTE", width: 160 },
  {
    field: "PEDIDO",
    headerName: "PEDIDO",
    width: 130,
    cellClassName: "pedido-cell",
  },
  {
    field: "PED",
    headerName: "PED",
    width: 110,
    valueFormatter: (value) => {
      const ped = Number(value).toFixed(0);
      return `${parseFloat(ped).toLocaleString()}`;
    },
    type: "number",
  },
  {
    field: "DESP",
    headerName: "DESP",
    width: 120,
    valueFormatter: (value) => {
      const desp = Number(value).toFixed(0);
      return `${parseFloat(desp).toLocaleString()}`;
    },
    type: "number",
  },
  {
    field: "PEND",
    headerName: "PEND",
    width: 120,
    valueFormatter: (value) => {
      const pend = Number(value).toFixed(0);
      return `${parseFloat(pend).toLocaleString()}`;
    },
    type: "number",
  },
  { field: "ESTADO", headerName: "ESTADO", width: 140 },
  {
    field: "AUTORIZADO",
    headerName: "AUTORIZADO",
    width: 170,
    renderCell: (params) => {
      const AUTORIZADO = params.row.AUTORIZADO;
      const cellStyle = {
        color:
          AUTORIZADO === "APROBADO"
            ? "#00ff00"
            : AUTORIZADO === "RETENIDO"
            ? "#ff0000"
            : "#000000",
        backgroundColor: "transparent",
        display: "flex",
        alignItems: "center",
        height: "100%",
      };
      return <Typography style={cellStyle}>{AUTORIZADO}</Typography>;
    },
  },
  { field: "VE", headerName: "VEND", width: 120, cellClassName: "autor-cell" },
];

const columnsF = [
  { field: "FACTURA", headerName: "FACTURA", width: 140 },
  {
    field: "FECHA_DESPACHO",
    headerName: "FECHA",
    width: 180,
    renderCell: (params) => fDate(params.value),
  },
  { field: "ANULADA", headerName: "ANULADA", width: 150 },
  {
    field: "PRECIO_TOTAL",
    headerName: "VALOR FACT",
    width: 170,
    valueFormatter: (value) => {
      const precio = Number(value).toFixed(0);
      return `${parseFloat(precio).toLocaleString()}`;
    },
    type: "number",
  },
  {
    field: "PEDIDO",
    headerName: "PEDIDO",
    width: 130,
    cellClassName: "pedido-cell",
  },
  { field: "ARTICULO", headerName: "ARTICULO", width: 150 },
  { field: "DESCRIPCION", headerName: "DESCRIPCION", width: 500 },
  {
    field: "CANTIDAD",
    headerName: "CANT",
    width: 120,
    valueFormatter: (value) => {
      const cantidad = Number(value).toFixed(0);
      return `${parseFloat(cantidad).toLocaleString()}`;
    },
    type: "number",
  },
  {
    field: "PRECIO_UNITARIO",
    headerName: "PRECIO UNI.",
    width: 160,
    valueFormatter: (value) => {
      const precio = Number(value).toFixed(0);
      return `${parseFloat(precio).toLocaleString()}`;
    },
    type: "number",
  },
  {
    field: "PORCIVA",
    headerName: "IVA",
    width: 100,
    valueFormatter: (value) => {
      const iva = Number(value).toFixed(1);
      return `${parseFloat(iva).toLocaleString()}`;
    },
    type: "number",
  },
  {
    field: "PORDESC",
    headerName: "DESC",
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
    field: "TOTAL_MERCADERIA",
    headerName: "VALOR TOTAL",
    width: 170,
    valueFormatter: (value) => {
      const precio = Number(value).toFixed(0);
      return `${parseFloat(precio).toLocaleString()}`;
    },
    type: "number",
    cellClassName: "autor-cell",
  },
  { field: "IDRUTERO", headerName: "ID RUTERO", width: 150 },
  { field: "IDGUIA", headerName: "ID GUIA", width: 130 },
  { field: "OBSERVACIONES", headerName: "OBSERVACIONES", width: 800 },
  { field: "RUBRO1", headerName: "DOCS 2", width: 400 },
];

const BuscarProductos = () => {
  const [value, setValue] = useState(0);
  const [pedidos, setPedidos] = useState([]);
  const [facturas, setFacturas] = useState([]);
  const [criterio, setCriterio] = useState("CODIGO");
  const [productos, setProductos] = useState([]);
  const [cargandoArticulos, setCargandoArticulos] = useState(false);
  const [cargandoPedidos, setCargandoPedidos] = useState(false);
  const [cargandoFacturas, setCargandoFacturas] = useState(false);
  const [errorConexionProductos, setErrorConexionProductos] = useState(false);
  const [errorConexionPedidos, setErrorConexionPedidos] = useState(false);
  const [errorConexionFacturas, setErrorConexionFacturas] = useState(false);
  const [valorBusqueda, setValorBusqueda] = useState("");
  const [seleccionarArticulo, setSeleccionarArticulo] = useState("");
  const [errorCriterio, setErrorCriterio] = useState(false);
  const [errorBusqueda, setErrorBusqueda] = useState(false);
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down("sm"));
  const textFieldRef = useRef(null);

  const options = [{ label: "CODIGO" }, { label: "REFERENCIA" }];

  const handleCriterioChange = (event, newValue) => {
    setCriterio(newValue?.label || "");
    if (newValue) {
      textFieldRef.current.focus();
    }
  };

  const handleValorChange = (event) => {
    setValorBusqueda(event.target.value);
  };

  // ESTA FUNCION HACE CONJUNTO CON LA SIGUIENTE DE ABAJO PARA QUE ESA FUNCIONE BIEN
  const quitarTildes = (texto) =>
    texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  const consultarArticulo = async () => {
    if (!criterio) {
      setErrorCriterio(true);
    } else {
      setErrorCriterio(false);
    }

    if (!valorBusqueda.trim()) {
      setErrorBusqueda(true);
      return;
    } else {
      setErrorBusqueda(false);
    }

    setCargandoArticulos(true);
    setErrorConexionProductos(false); // reset antes de la búsqueda

    try {
      // Si es búsqueda por REFERENCIA, traemos todos y filtramos localmente
      if (criterio === "REFERENCIA") {
        const response = await fetch("/api/productos/listar_solo_para_mg", {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        });

        if (!response.ok) throw new Error("Error en la carga de productos");

        const todosLosProductos = await response.json();
        const palabras = quitarTildes(valorBusqueda.toLowerCase())
          .split(" ")
          .filter(Boolean);

        const productosFiltrados = todosLosProductos.filter((producto) => {
          const texto = quitarTildes(
            `${producto.ARTICULO || ""} ${
              producto.DESCRIPCION || ""
            }`.toLowerCase()
          );
          return palabras.every((palabra) => texto.includes(palabra));
        });

        setProductos(productosFiltrados);

        if (productosFiltrados.length > 0) {
          setSeleccionarArticulo(productosFiltrados[0]);
          setValue(0);
          //Evitar dejar console.log() en produccion
          //console.log("Referencia encontrada...");
        } else {
          setSeleccionarArticulo("");
          setValue(0);
          Swal.fire({
            icon: "warning",
            title: "La referencia solicitada no existe.",
            text: "Por favor, intente nuevamente.",
            confirmButtonColor: "#808080",
            focusConfirm: true, // El foco inicial en "Confirmar"
            // Esto asegura que el Swal quede encima de los modales
            customClass: { container: "swal-top" },
          });
        }
      } else {
        // Búsqueda por CÓDIGO (búsqueda directa al backend)
        const endpoint = `/api/productos/${valorBusqueda}`;
        const response = await fetch(endpoint, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        });

        if (response.status === 404) {
          // caso explícito: producto no existe
          setProductos([]);
          setSeleccionarArticulo("");
          setValue(0);
          Swal.fire({
            icon: "warning",
            title: "El código solicitado no existe.",
            text: "Por favor, intente nuevamente.",
            confirmButtonColor: "#808080",
            focusConfirm: true,
            customClass: { container: "swal-top" },
          });
          return; // evitamos ir al catch
        }

        if (!response.ok) {
          throw new Error(`Error en la búsqueda (${response.status})`);
        }

        const datos = await response.json();
        setProductos(datos);

        if (datos.length > 0) {
          setSeleccionarArticulo(datos[0]);
          setValue(0);
        } else {
          // por si acaso el backend devuelve 200 con []
          setSeleccionarArticulo("");
          Swal.fire({
            icon: "warning",
            title: "El código solicitado no existe.",
            text: "Por favor, intente nuevamente.",
            confirmButtonColor: "#808080",
            focusConfirm: true,
            customClass: { container: "swal-top" },
          });
        }
      }
    } catch (error) {
      setProductos([]);
      setErrorConexionProductos(true);
      Swal.fire({
        icon: "error",
        title: "❌ Error al cargar los artículos",
        text: "Por favor, revise su conexión e intente nuevamente.",
        confirmButtonColor: "#808080",
        focusConfirm: true,
        customClass: { container: "swal-top" },
      });
      setSeleccionarArticulo("");
    } finally {
      setCargandoArticulos(false);
    }
  };

  const handleKeyPress = (event) => {
    if (event.key === "Enter") {
      consultarArticulo();
    }
  };

  const handleChanges = (event, newValue) => {
    setValue(newValue);
  };

  const handleRowClick = (params) => {
    setSeleccionarArticulo(params.row);
  };

  const obtenerPedidos = async (seleccionarArticulo) => {
    try {
      const response = await fetch(
        `/api/productos/pedidos/${seleccionarArticulo.ARTICULO}`,
        { method: "GET", headers: { "Content-Type": "application/json" } }
      );

      if (!response.ok) {
        if (response.status === 404) {
          // Aquí sí es válido decir "no hay pedidos"
          return [];
        }
        throw new Error(`Error en la solicitud: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Error al cargar los pedidos", error);
      setErrorConexionPedidos(true); // marcamos error de conexión
      Swal.fire({
        title: "❌ Error al cargar los pedidos",
        text: "Por favor, revise su conexión e intente nuevamente.",
        icon: "error",
        confirmButtonColor: "#808080",
        focusConfirm: true,
        customClass: { container: "swal-top" },
      });
      return null; // importante: no devolver []
    }
  };

  const obtenerFacturas = async (seleccionarArticulo) => {
    try {
      const response = await fetch(
        `/api/productos/facturas/${seleccionarArticulo.ARTICULO}`,
        { method: "GET", headers: { "Content-Type": "application/json" } }
      );

      if (!response.ok) {
        if (response.status === 404) {
          // Aquí sí es válido decir "no hay pedidos"
          return [];
        }
        throw new Error(`Error en la solicitud: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Error al cargar las facturas", error);
      setErrorConexionFacturas(true); // marcamos error de conexión
      Swal.fire({
        title: "❌ Error al cargar las facturas",
        text: "Por favor, revise su conexión e intente nuevamente.",
        icon: "error",
        confirmButtonColor: "#808080",
        focusConfirm: true,
        customClass: { container: "swal-top" },
      });
      return null; // importante: no devolver []
    }
  };

  const conseguirPedidos = async () => {
    setCargandoPedidos(true);
    setPedidos([]);
    setErrorConexionPedidos(false); // reset
    try {
      const datos = await obtenerPedidos(seleccionarArticulo);
      if (datos) setPedidos(datos); // solo si hubo datos válidos
    } finally {
      setCargandoPedidos(false);
    }
  };

  const conseguirFacturas = async () => {
    setCargandoFacturas(true);
    setFacturas([]); // Opcional: limpiar mientras carga
    setErrorConexionFacturas(false); // reset
    try {
      const datos = await obtenerFacturas(seleccionarArticulo);
      if (datos) setFacturas(datos); // solo si hubo datos válidos
    } finally {
      setCargandoFacturas(false);
    }
  };

  return (
    <>
      <Banner />

      <Box className="container">
        <Box>
          {/* BODY COMPLETO */}
          <Grid
            container
            direction="column"
            sx={{ bgcolor: "#ffffff", padding: 2 }}
          >
            {/* PANEL SUPERIOR DEL TITULO Y CAMPOS DE ENTRADA */}
            <Box
              sx={{
                display: "flex",
                flexDirection: { xs: "column", md: "row" },
                alignItems: "center",
                justifyContent: "flex-start",
                width: "100%",
                gap: 1,
                mb: 2,
              }}
            >
              {/* LADO IZQUIERDO */}
              <Box
                sx={{
                  display: "flex",
                  flexDirection: { xs: "column", md: "row" },
                  alignItems: { xs: "flex-start", md: "center" },
                  justifyContent: "flex-start",
                  gap: 1,
                  width: "100%",
                }}
              >
                {/* TITULO */}
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-start",
                  }}
                >
                  {/* Título */}
                  <h2 style={{ margin: 0, whiteSpace: "nowrap" }}>
                    <strong>Buscar por</strong>
                  </h2>
                </Box>

                {/* CAMPOS Y BOTON */}
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: { xs: "column", sm: "row", md: "row" },
                    alignItems: "center",
                    gap: 1,
                    width: "100%",
                  }}
                >
                  <Autocomplete
                    id="size-small-outlined"
                    size="small"
                    disablePortal
                    options={options}
                    value={criterio}
                    onChange={handleCriterioChange}
                    fullWidth
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Criterio de Busqueda"
                        variant="outlined"
                        fullWidth
                        error={errorCriterio}
                        helperText={
                          errorCriterio ? "El criterio es requerido" : ""
                        }
                      />
                    )}
                    sx={{
                      minWidth: { xs: "100%", sm: "40%", md: 190 },
                      maxWidth: { xs: "100%", sm: "40%", md: 190 },
                    }}
                  />

                  {/* BUSCADOR Y BOTON */}
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: { xs: "column", sm: "row", md: "row" },
                      alignItems: "center",
                      width: "100%",
                    }}
                  >
                    <TextField
                      inputRef={textFieldRef}
                      size="small"
                      label="Buscar..."
                      value={valorBusqueda}
                      onChange={handleValorChange}
                      onKeyPress={handleKeyPress}
                      error={errorBusqueda}
                      helperText={
                        errorBusqueda ? "Este valor es requerido" : ""
                      }
                      fullWidth
                      sx={{
                        minWidth: { xs: "100%", sm: "45%", md: 200 },
                        maxWidth: { xs: "100%", sm: "100%", md: 220 },
                      }}
                      // BOTON DE LIMPIAR CAMPO
                      InputProps={{
                        endAdornment: (
                          <>
                            {valorBusqueda && (
                              <InputAdornment position="end">
                                <IconButton
                                  onClick={() => {
                                    setValorBusqueda("");
                                    setProductos([]);
                                    setSeleccionarArticulo("");
                                    setFacturas([]);
                                    setPedidos([]);
                                    setValue(0); // Reiniciar pestaña
                                    textFieldRef.current?.focus(); // Devuelve el foco
                                  }}
                                  size="small"
                                >
                                  <GridClearIcon />
                                </IconButton>
                              </InputAdornment>
                            )}
                          </>
                        ),
                      }}
                    />

                    {/* Botón de búsqueda */}
                    <IconButton
                      title="Buscar artículo"
                      aria-label="Buscar artículo"
                      onClick={consultarArticulo}
                    >
                      <CheckIcon
                        sx={{ fontSize: 45 }}
                        color="success"
                      />
                    </IconButton>
                  </Box>
                </Box>
              </Box>

              {/* LADO DERECHO */}
              <Box
                sx={{
                  display: "flex",
                  flexDirection: { xs: "column", sm: "row", md: "row" },
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 1,
                  width: "100%",
                }}
              >
                <Box
                  sx={{
                    flexGrow: 1,
                    display: "flex",
                    justifyContent: "center",
                  }}
                >
                  <h3 style={{ margin: 0, color: "#db2093" }}>
                    {seleccionarArticulo.ARTICULO} -{" "}
                    {seleccionarArticulo.DESCRIPCION}
                  </h3>
                </Box>

                {/* Botón de Excel */}
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: { xs: "center", sm: "flex-end" },
                    width: { xs: "100%", sm: "auto" }, // centrado en móviles
                  }}
                >
                  <BotonExcel datos={productos} />
                </Box>
              </Box>
            </Box>

            {/* ---------------------------------------------------------------------------------------------------------------------------------------------- */}
            {/* PARTE DE ABAJO. LA TABLA */}

            <Grid
              xs={12}
              sx={{ width: "100%" }}
            >
              <Box sx={{ width: "100%" }}>
                <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
                  <Tabs
                    value={value}
                    onChange={handleChanges}
                    variant="scrollable"
                    scrollButtons="auto"
                    aria-label="scrollable tabs"
                  >
                    <Tab
                      label="Articulos"
                      {...a11yProps(0)}
                    />
                    <Tab
                      label={`Pedidos: ${pedidos.length}`}
                      {...a11yProps(1)}
                      onClick={conseguirPedidos}
                    />
                    <Tab
                      label={`Facturas: ${facturas.length}`}
                      {...a11yProps(2)}
                      onClick={conseguirFacturas}
                    />
                  </Tabs>
                </Box>

                <CustomTabPanel
                  component={Box}
                  value={value}
                  index={0}
                  dir={theme.direction}
                >
                  {cargandoArticulos ? (
                    <Box sx={{ width: "100%" }}>
                      <LinearProgress />
                    </Box>
                  ) : (
                    <DataGrid
                      rows={productos}
                      columns={columns}
                      pageSizeOptions={[12, 20, 30]}
                      getRowId={(row) => row.ARTICULO}
                      onRowClick={handleRowClick}
                      initialState={{
                        pagination: {
                          paginationModel: { page: 0, pageSize: 12 },
                        },
                      }}
                      sx={{
                        "& .MuiDataGrid-columnHeaderTitle": {
                          fontWeight: "bold",
                        },
                      }}
                      slots={{
                        noRowsOverlay: () =>
                          errorConexionProductos ? (
                            <Box
                              sx={{
                                height: "100%",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: "1rem",
                                color: "#ff0000",
                              }}
                            >
                              Error de conexión. No se cargaron los datos del
                              artículo.
                            </Box>
                          ) : (
                            <Box
                              sx={{
                                height: "100%",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: "1rem",
                                color: "#808080",
                              }}
                            >
                              <h2>No hay artículos seleccionados.</h2>
                            </Box>
                          ),
                      }}
                    />
                  )}
                </CustomTabPanel>

                <CustomTabPanel
                  component={Box}
                  value={value}
                  index={1}
                  dir={theme.direction}
                >
                  {cargandoPedidos ? (
                    <Box sx={{ width: "100%" }}>
                      <LinearProgress />
                    </Box>
                  ) : (
                    <DataGrid
                      rows={pedidos}
                      columns={columnsP}
                      getRowId={(row) => row.PEDIDO}
                      pageSizeOptions={[12, 20, 30]}
                      initialState={{
                        pagination: {
                          paginationModel: { page: 0, pageSize: 12 },
                        },
                      }}
                      sx={{
                        "& .MuiDataGrid-columnHeaderTitle": {
                          fontWeight: "bold",
                        },
                      }}
                      slots={{
                        noRowsOverlay: () =>
                          errorConexionPedidos ? (
                            <Box
                              sx={{
                                height: "100%",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: "1rem",
                                color: "#ff0000",
                              }}
                            >
                              Error de conexión. No se cargaron los pedidos.
                            </Box>
                          ) : (
                            <Box
                              sx={{
                                height: "100%",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: "1rem",
                                color: "#808080",
                              }}
                            >
                              <h2>No hay pedidos para este artículo.</h2>
                            </Box>
                          ),
                      }}
                    />
                  )}
                </CustomTabPanel>

                <CustomTabPanel
                  component={Box}
                  value={value}
                  index={2}
                  dir={theme.direction}
                >
                  {cargandoFacturas ? (
                    <Box sx={{ width: "100%" }}>
                      <LinearProgress />
                    </Box>
                  ) : (
                    <DataGrid
                      rows={facturas}
                      columns={columnsF}
                      initialState={{
                        pagination: {
                          paginationModel: { page: 0, pageSize: 12 },
                        },
                      }}
                      pageSizeOptions={[12, 20, 30]}
                      getRowId={(row) => row.FACTURA}
                      sx={{
                        "& .MuiDataGrid-columnHeaderTitle": {
                          fontWeight: "bold",
                        },
                      }}
                      slots={{
                        noRowsOverlay: () =>
                          errorConexionFacturas ? (
                            <Box
                              sx={{
                                height: "100%",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: "1rem",
                                color: "#ff0000",
                              }}
                            >
                              Error de conexión. No se cargaron las facturas.
                            </Box>
                          ) : (
                            <Box
                              sx={{
                                height: "100%",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: "1rem",
                                color: "#808080",
                              }}
                            >
                              <h2>No hay facturas para este artículo.</h2>
                            </Box>
                          ),
                      }}
                    />
                  )}
                </CustomTabPanel>
              </Box>
            </Grid>
          </Grid>
        </Box>
      </Box>
    </>
  );
};

export default BuscarProductos;
