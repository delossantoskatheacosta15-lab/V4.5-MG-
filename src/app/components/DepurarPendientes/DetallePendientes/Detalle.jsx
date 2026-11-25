"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import {
  Box,
  Typography,
  Paper,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableContainer,
  TablePagination,
  CircularProgress,
  TextField,
  InputAdornment,
  IconButton,
  Menu,
  MenuItem,
  Chip,
} from "@mui/material";
import FilterAltIcon from "@mui/icons-material/FilterAlt";
import ClearIcon from "@mui/icons-material/Clear";
import { Conexion } from "@/conexion";
import { useRouter } from "next/navigation";

import { pdf } from "@react-pdf/renderer";

// ------------------------------------------------------------
// FUNCIONES AUXILIARES
// ------------------------------------------------------------
const formatearMoneda = (valor) => {
  if (typeof valor !== "number" || isNaN(valor)) return "$0";
  return new Intl.NumberFormat("es-CO", {
    style: "decimal",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(valor);
};

const formatearFecha = (fechaISO) => {
  if (!fechaISO) return "";
  const fecha = new Date(fechaISO);
  return fecha.toLocaleDateString("es-CO", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
};

const quitarTildes = (texto) =>
  texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

// ------------------------------------------------------------
// Función para codificar parámetros en Base64
// ------------------------------------------------------------
const encodeParams = (obj) => {
  try {
    const jsonString = JSON.stringify(obj);
    // Eliminar caracteres '=' para que la URL sea más limpia (opcional)
    return btoa(jsonString).replace(/=/g, "");
  } catch (error) {
    console.error("Error encoding params:", error);
    return "";
  }
};

// ------------------------------------------------------------
// COMPONENTE PRINCIPAL
// ------------------------------------------------------------
export default function DetallePendietes({ vendedor }) {
  const [datos, setDatos] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const router = useRouter();

  // Estados para el buscador
  const [busqueda, setBusqueda] = useState("");
  const [filtroCampo, setFiltroCampo] = useState("todo"); // valores: todo, clientes, linea, productos, ciudad
  const [filterAnchorEl, setFilterAnchorEl] = useState(null);
  const inputRef = useRef(null);
  const [genrandoPDF, setGenerandoPDF] = useState(false);

  // Carga de datos cuando cambia el vendedor
  useEffect(() => {
    if (!vendedor) {
      setDatos([]);
      return;
    }

    const cargarDatos = async () => {
      setCargando(true);
      setError(null);
      try {
        const response = await fetch(
          `${Conexion.url}/pedidos/informes/reporte_pendientes_por_vendedor/${vendedor}`
        );
        if (!response.ok) throw new Error("Error al cargar el reporte");
        const data = await response.json();
        setDatos(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message);
      } finally {
        setCargando(false);
      }
    };

    cargarDatos();
  }, [vendedor]);

  useEffect(() => {
    setPage(0);
  }, [busqueda, filtroCampo]);
  // ------------------------------------------------------------
  // Lógica de filtrado
  // ------------------------------------------------------------
  const datosFiltrados = useMemo(() => {
    if (!busqueda.trim()) return datos;

    const termino = quitarTildes(busqueda.toLowerCase());

    return datos.filter((row) => {
      // Función para verificar si un campo incluye el término
      const campoIncluye = (valor) => {
        if (!valor) return false;
        return quitarTildes(valor.toString().toLowerCase()).includes(termino);
      };

      switch (filtroCampo) {
        case "clientes":
          // Buscar en CODCLIENTE y NOMCLIENTE
          return campoIncluye(row.CODCLIENTE) || campoIncluye(row.NOMCLIENTE);
        case "linea":
          return campoIncluye(row.LINEA);
        case "productos":
          // Buscar en NUMPED (pedido)
          return campoIncluye(row.CODREF);
        case "ciudad":
          return campoIncluye(row.CIUDAD);
        case "todo":
        default:
          // Buscar en todos los campos relevantes
          return (
            campoIncluye(row.CODCLIENTE) ||
            campoIncluye(row.NOMCLIENTE) ||
            campoIncluye(row.CIUDAD) ||
            campoIncluye(row.NUMPED) ||
            campoIncluye(row.CODREF) ||
            campoIncluye(row.NOMREF) ||
            campoIncluye(row.LINEA) ||
            campoIncluye(row.ESTADO) ||
            campoIncluye(row.TELEFONO1)
          );
      }
    });
  }, [datos, busqueda, filtroCampo]);

  // ------------------------------------------------------------
  // Manejadores de eventos
  // ------------------------------------------------------------
  const handleChangePage = (event, newPage) => setPage(newPage);
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleFilterClick = (event) => setFilterAnchorEl(event.currentTarget);
  const handleFilterClose = (campo) => {
    if (campo) setFiltroCampo(campo);
    setFilterAnchorEl(null);
  };
  const handleClearBusqueda = () => {
    setBusqueda("");
    inputRef.current?.focus();
  };

  const handleGenerarPDF = async () => {
    if (!vendedorSeleccionado) {
      setSnackbar({
        open: true,
        message: "Seleccione un vendedor primero",
        severity: "warning",
      });
      return;
    }

    setGenerandoPDF(true);
    try {
      // 1. Obtener información del vendedor
      const vendor = vendedores.find(
        (v) => v.VENDEDOR === vendedorSeleccionado
      );
      if (!vendor) throw new Error("Vendedor no encontrado");

      // 2. Obtener detalle de líneas (mismo endpoint que ReportePendientesVendedor)
      const response = await fetch(
        `${Conexion.url}/pedidos/informes/reporte_pendientes_por_vendedor/${vendedorSeleccionado}`
      );
      if (!response.ok) throw new Error("Error al cargar datos para el PDF");
      const lineas = await response.json(); // Array de objetos con cada línea de pedido

      // 3. Agrupar por cliente y pedido
      const clientesMap = new Map();
      lineas.forEach((item) => {
        const clienteId = item.CODCLIENTE;
        if (!clientesMap.has(clienteId)) {
          clientesMap.set(clienteId, {
            CLIENTE: item.CODCLIENTE,
            NOMCLIENTE: item.NOMCLIENTE,
            CIUDAD: item.CIUDAD,
            TELEFONO1: item.TELEFONO1,
            pedidosMap: new Map(),
          });
        }
        const cliente = clientesMap.get(clienteId);
        const pedidoId = item.NUMPED;
        if (!cliente.pedidosMap.has(pedidoId)) {
          cliente.pedidosMap.set(pedidoId, {
            PEDIDO: item.NUMPED,
            FECHA_PEDIDO: item.FECHA_PEDIDO,
            items: [],
            totalPedido: 0,
          });
        }
        const pedido = cliente.pedidosMap.get(pedidoId);
        pedido.items.push({
          CODIGO: item.CODREF,
          DESCRIPCION: item.NOMREF,
          CANTIDAD: item.PEND,
          PRECIO: item.PRECIO,
          TOTAL: item.TOTAL,
        });
        pedido.totalPedido += item.TOTAL;
      });

      // Convertir Maps a arrays
      const clientes = Array.from(clientesMap.values()).map((cliente) => ({
        ...cliente,
        pedidos: Array.from(cliente.pedidosMap.values()),
      }));

      // 4. Calcular totales globales
      const totalCantidadPend = lineas.reduce(
        (sum, item) => sum + item.PEND,
        0
      );
      const totalValorPend = lineas.reduce((sum, item) => sum + item.TOTAL, 0);
      const totalDisponible = clientes.reduce(
        (sum, c) => sum + parseMonto(c.TOTALDISP || 0),
        0
      ); // Usamos los datos de clientes (ya cargados en el estado)

      // 5. Generar PDF
      const blob = await pdf(
        <PendientesPDF
          vendor={vendor}
          clientes={clientes}
          totalCantidadPend={totalCantidadPend}
          totalValorPend={totalValorPend}
          totalDisponible={totalDisponible}
        />
      ).toBlob();
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank");
      URL.revokeObjectURL(url);
    } catch (error) {
      setSnackbar({
        open: true,
        message: `Error al generar PDF: ${error.message}`,
        severity: "error",
      });
    } finally {
      setGenerandoPDF(false);
    }
  };

  // ------------------------------------------------------------
  // Render condicional
  // ------------------------------------------------------------
  if (!vendedor) {
    return (
      <Box sx={{ p: 2, textAlign: "center" }}>
        <Typography
          variant="body2"
          color="text.secondary"
        >
          Seleccione un vendedor para ver el reporte
        </Typography>
      </Box>
    );
  }

  if (cargando) {
    return (
      <Box sx={{ p: 2, textAlign: "center" }}>
        <CircularProgress size={30} />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 2, textAlign: "center" }}>
        <Typography color="error">{error}</Typography>
      </Box>
    );
  }

  if (datos.length === 0) {
    return (
      <Box sx={{ p: 2, textAlign: "center" }}>
        <Typography
          variant="body2"
          color="text.secondary"
        >
          No hay datos para este vendedor
        </Typography>
      </Box>
    );
  }

  // Paginación local sobre los datos filtrados
  const paginatedData = datosFiltrados.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  return (
    <Box sx={{ width: "100%" }}>
      {/* Barra de búsqueda */}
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
        <Box sx={{ display: "flex", alignItems: "center", flex: 1, gap: 1 }}>
          <TextField
            placeholder="Buscar..."
            variant="outlined"
            size="small"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            inputRef={inputRef}
            sx={{ flex: 1 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <IconButton
                    onClick={handleFilterClick}
                    edge="start"
                    size="small"
                    sx={{
                      color:
                        filtroCampo !== "todo" ? "primary.main" : "inherit",
                    }}
                  >
                    <FilterAltIcon fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ),
              endAdornment: busqueda && (
                <InputAdornment position="end">
                  <IconButton
                    onClick={handleClearBusqueda}
                    edge="end"
                    size="small"
                  >
                    <ClearIcon fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          {/* Menú para seleccionar campo de filtro */}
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
              onClick={() => handleFilterClose("clientes")}
              selected={filtroCampo === "clientes"}
            >
              Clientes
            </MenuItem>
            <MenuItem
              onClick={() => handleFilterClose("linea")}
              selected={filtroCampo === "linea"}
            >
              Línea
            </MenuItem>
            <MenuItem
              onClick={() => handleFilterClose("productos")}
              selected={filtroCampo === "productos"}
            >
              Productos
            </MenuItem>
            <MenuItem
              onClick={() => handleFilterClose("ciudad")}
              selected={filtroCampo === "ciudad"}
            >
              Ciudad
            </MenuItem>
          </Menu>

          {/* Chip que muestra el filtro activo (solo si no es "todo") */}
          {filtroCampo !== "todo" && (
            <Chip
              label={`Filtrando por: ${
                filtroCampo === "clientes"
                  ? "Clientes"
                  : filtroCampo === "linea"
                  ? "Línea"
                  : filtroCampo === "productos"
                  ? "Producto"
                  : "Ciudad"
              }`}
              size="small"
              onDelete={() => setFiltroCampo("todo")}
              sx={{ ml: 1 }}
            />
          )}
        </Box>

        {/* Contador de resultados filtrados */}
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ whiteSpace: "nowrap" }}
        >
          {datosFiltrados.length} resultados
        </Typography>
      </Paper>

      {/* Tabla */}
      <TableContainer
        component={Paper}
        variant="outlined"
        sx={{ maxHeight: 500 }}
      >
        <Table
          stickyHeader
          size="small"
        >
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: "bold", fontSize: "0.8rem" }}>
                Cliente
              </TableCell>
              <TableCell sx={{ fontWeight: "bold", fontSize: "0.8rem" }}>
                Nombre Cliente
              </TableCell>
              <TableCell sx={{ fontWeight: "bold", fontSize: "0.8rem" }}>
                Ciudad
              </TableCell>
              <TableCell sx={{ fontWeight: "bold", fontSize: "0.8rem" }}>
                Pedido
              </TableCell>
              <TableCell sx={{ fontWeight: "bold", fontSize: "0.8rem" }}>
                Fecha
              </TableCell>
              <TableCell sx={{ fontWeight: "bold", fontSize: "0.8rem" }}>
                Referencia
              </TableCell>
              <TableCell sx={{ fontWeight: "bold", fontSize: "0.8rem" }}>
                Nombre Ref
              </TableCell>
              <TableCell sx={{ fontWeight: "bold", fontSize: "0.8rem" }}>
                Pend
              </TableCell>
              <TableCell sx={{ fontWeight: "bold", fontSize: "0.8rem" }}>
                Precio
              </TableCell>
              <TableCell sx={{ fontWeight: "bold", fontSize: "0.8rem" }}>
                Total
              </TableCell>
              <TableCell sx={{ fontWeight: "bold", fontSize: "0.8rem" }}>
                Línea
              </TableCell>
              <TableCell sx={{ fontWeight: "bold", fontSize: "0.8rem" }}>
                Estado
              </TableCell>
              <TableCell sx={{ fontWeight: "bold", fontSize: "0.8rem" }}>
                Teléfono1
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedData.map((row, index) => (
              <TableRow
                key={index}
                hover
                onClick={() => {
                  const params = {
                    pedidoId: row.NUMPED,
                    tab: 1,
                    from: "pendientes",
                  };
                  const encoded = encodeParams(params);
                  router.push(`/start/pedidos/pedidosC?data=${encoded}`);
                }}
                sx={{ cursor: "pointer" }}
              >
                <TableCell sx={{ fontSize: "0.75rem" }}>
                  {row.CODCLIENTE}
                </TableCell>
                <TableCell sx={{ fontSize: "0.75rem" }}>
                  {row.NOMCLIENTE}
                </TableCell>
                <TableCell sx={{ fontSize: "0.75rem" }}>{row.CIUDAD}</TableCell>
                <TableCell sx={{ fontSize: "0.75rem" }}>{row.NUMPED}</TableCell>
                <TableCell sx={{ fontSize: "0.75rem" }}>
                  {formatearFecha(row.FECHA_PEDIDO)}
                </TableCell>
                <TableCell sx={{ fontSize: "0.75rem" }}>{row.CODREF}</TableCell>
                <TableCell sx={{ fontSize: "0.75rem" }}>{row.NOMREF}</TableCell>
                <TableCell sx={{ fontSize: "0.75rem", textAlign: "right" }}>
                  {row.PEND}
                </TableCell>
                <TableCell sx={{ fontSize: "0.75rem", textAlign: "right" }}>
                  {formatearMoneda(row.PRECIO)}
                </TableCell>
                <TableCell sx={{ fontSize: "0.75rem", textAlign: "right" }}>
                  {formatearMoneda(row.TOTAL)}
                </TableCell>
                <TableCell sx={{ fontSize: "0.75rem" }}>{row.LINEA}</TableCell>
                <TableCell sx={{ fontSize: "0.75rem" }}>{row.ESTADO}</TableCell>
                <TableCell sx={{ fontSize: "0.75rem" }}>
                  {row.TELEFONO1}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Paginación */}
      <TablePagination
        rowsPerPageOptions={[5, 10, 25, 50]}
        component="div"
        count={datosFiltrados.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        labelRowsPerPage="Filas por página:"
        sx={{
          ".MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows":
            {
              fontSize: "0.75rem",
            },
        }}
      />
    </Box>
  );
}
