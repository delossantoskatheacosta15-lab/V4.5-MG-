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
import Link from "next/link";
import { ordenarPorFechaAsc } from "@/app/utils/ordenarPorFecha";

// ------------------------------------------------------------
// FUNCIONES AUXILIARES
// ------------------------------------------------------------
const formatearMoneda = (valor) => {
  if (typeof valor !== "number" || isNaN(valor)) return "0";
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
// COMPONENTE PRINCIPAL
// ------------------------------------------------------------
export default function DetalleDigitadosPorFacturar({ vendedor }) {
  const [datos, setDatos] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Estados para el buscador
  const [busqueda, setBusqueda] = useState("");
  const [filtroCampo, setFiltroCampo] = useState("todo");
  const [filterAnchorEl, setFilterAnchorEl] = useState(null);
  const inputRef = useRef(null);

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
          `${Conexion.url}/pedidos/informes/detalle_digitados_por_facturar?vendedor=${vendedor}`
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
      const campoIncluye = (valor) => {
        if (!valor) return false;
        return quitarTildes(valor.toString().toLowerCase()).includes(termino);
      };

      switch (filtroCampo) {
        case "cliente":
          return campoIncluye(row.CODCLIENTE) || campoIncluye(row.NOMCLIENTE);
        case "ciudad":
          return campoIncluye(row.CIUDAD);
        case "pedido":
          return campoIncluye(row.NUMPED);
        case "estado":
          return campoIncluye(row.ESTADO_WMS);
        case "vendedor":
          return campoIncluye(row.VENDEDOR) || campoIncluye(row.NOMVE);
        case "todo":
        default:
          return (
            campoIncluye(row.CODCLIENTE) ||
            campoIncluye(row.NOMCLIENTE) ||
            campoIncluye(row.CIUDAD) ||
            campoIncluye(row.NUMPED) ||
            campoIncluye(row.ESTADO_WMS) ||
            campoIncluye(row.VENDEDOR) ||
            campoIncluye(row.NOMVE) ||
            campoIncluye(row.DETALLE_GESTION) ||
            campoIncluye(row.USUARIO_PICKING)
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

  // ------------------------------------------------------------
  // Render condicional
  // ------------------------------------------------------------
  if (!vendedor) {
    return (
      <Box sx={{ p: 2, textAlign: "center" }}>
        <Typography
          variant="body2"
          sx={{
            color: "text.secondary"
          }}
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
          sx={{
            color: "text.secondary"
          }}
        >
          No hay datos para este vendedor
        </Typography>
      </Box>
    );
  }

  // Paginación local sobre los datos filtrados
  // Los pedidos más viejos primero
  const paginatedData = ordenarPorFechaAsc(datosFiltrados, "FECHA_PEDIDO").slice(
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
            slotProps={{
              input: {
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
              }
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
              onClick={() => handleFilterClose("cliente")}
              selected={filtroCampo === "cliente"}
            >
              Cliente
            </MenuItem>
            <MenuItem
              onClick={() => handleFilterClose("ciudad")}
              selected={filtroCampo === "ciudad"}
            >
              Ciudad
            </MenuItem>
            <MenuItem
              onClick={() => handleFilterClose("pedido")}
              selected={filtroCampo === "pedido"}
            >
              Pedido
            </MenuItem>
            <MenuItem
              onClick={() => handleFilterClose("estado")}
              selected={filtroCampo === "estado"}
            >
              Estado WMS
            </MenuItem>
            <MenuItem
              onClick={() => handleFilterClose("vendedor")}
              selected={filtroCampo === "vendedor"}
            >
              Vendedor
            </MenuItem>
          </Menu>

          {/* Chip que muestra el filtro activo */}
          {filtroCampo !== "todo" && (
            <Chip
              label={`Filtrando por: ${
                filtroCampo === "cliente"
                  ? "Cliente"
                  : filtroCampo === "ciudad"
                  ? "Ciudad"
                  : filtroCampo === "pedido"
                  ? "Pedido"
                  : filtroCampo === "estado"
                  ? "Estado"
                  : "Vendedor"
              }`}
              size="small"
              onDelete={() => setFiltroCampo("todo")}
              sx={{ ml: 1 }}
            />
          )}
        </Box>

        {/* Contador de resultados */}
        <Typography
          variant="body2"
          sx={{
            color: "text.secondary",
            whiteSpace: "nowrap"
          }}>
          {datosFiltrados.length} resultados
        </Typography>
      </Paper>

      {/* Tabla */}
      <TableContainer
        component={Paper}
        variant="outlined"
        sx={{ maxHeight: 500, overflowX: "auto" }}
      >
        <Table
          stickyHeader
          size="small"
        >
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: "bold", fontSize: "0.8rem" }}>
                Fecha Pedido
              </TableCell>
              <TableCell sx={{ fontWeight: "bold", fontSize: "0.8rem" }}>
                Pedido
              </TableCell>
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
                Vendedor
              </TableCell>
              <TableCell sx={{ fontWeight: "bold", fontSize: "0.8rem" }}>
                Nombre Vendedor
              </TableCell>
              <TableCell
                sx={{ fontWeight: "bold", fontSize: "0.8rem" }}
                align="right"
              >
                Total Pedido
              </TableCell>
              <TableCell
                sx={{ fontWeight: "bold", fontSize: "0.8rem" }}
                align="right"
              >
                Total Disponible
              </TableCell>
              <TableCell sx={{ fontWeight: "bold", fontSize: "0.8rem" }}>
                Fecha Recibido MG
              </TableCell>
              <TableCell sx={{ fontWeight: "bold", fontSize: "0.8rem" }}>
                Entregado Por
              </TableCell>
              <TableCell sx={{ fontWeight: "bold", fontSize: "0.8rem" }}>
                Estado WMS
              </TableCell>
              <TableCell sx={{ fontWeight: "bold", fontSize: "0.8rem" }}>
                Fecha Entrega WMS
              </TableCell>
              <TableCell sx={{ fontWeight: "bold", fontSize: "0.8rem" }}>
                Usuario Picking
              </TableCell>
              <TableCell sx={{ fontWeight: "bold", fontSize: "0.8rem" }}>
                Detalle Gestión
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedData.map((row, index) => (
              <TableRow
                key={index}
                hover
              >
                <TableCell sx={{ fontSize: "0.75rem" }}>
                  {formatearFecha(row.FECHA_PEDIDO)}
                </TableCell>
                <TableCell sx={{ fontSize: "0.75rem" }}>
                  {row.NUMPED ? (
                    <Link
                      href={`/start/pedidos/pedidosC?${new URLSearchParams({
                        pedidoId: String(row.NUMPED),
                        from: "pendientes",
                      }).toString()}`}
                      style={{ color: "#00796b", fontWeight: 600, textDecoration: "underline" }}
                    >
                      {row.NUMPED}
                    </Link>
                  ) : (
                    ""
                  )}
                </TableCell>
                <TableCell sx={{ fontSize: "0.75rem" }}>
                  {row.CODCLIENTE}
                </TableCell>
                <TableCell sx={{ fontSize: "0.75rem" }}>
                  {row.NOMCLIENTE}
                </TableCell>
                <TableCell sx={{ fontSize: "0.75rem" }}>{row.CIUDAD}</TableCell>
                <TableCell sx={{ fontSize: "0.75rem" }}>
                  {row.VENDEDOR}
                </TableCell>
                <TableCell sx={{ fontSize: "0.75rem" }}>{row.NOMVE}</TableCell>
                <TableCell sx={{ fontSize: "0.75rem", textAlign: "right" }}>
                  {formatearMoneda(row.TOTAL_PEDIDO)}
                </TableCell>
                <TableCell sx={{ fontSize: "0.75rem", textAlign: "right" }}>
                  {formatearMoneda(row.TOTAL_DISPONIBLE)}
                </TableCell>
                <TableCell sx={{ fontSize: "0.75rem" }}>
                  {row.FECHA_RECIBIDO_MG
                    ? formatearFecha(row.FECHA_RECIBIDO_MG)
                    : "-"}
                </TableCell>
                <TableCell sx={{ fontSize: "0.75rem" }}>
                  {row.ENTREGADO_POR || "-"}
                </TableCell>
                <TableCell sx={{ fontSize: "0.75rem" }}>
                  {row.ESTADO_WMS}
                </TableCell>
                <TableCell sx={{ fontSize: "0.75rem" }}>
                  {row.FECHA_ENTREGA_WMS
                    ? formatearFecha(row.FECHA_ENTREGA_WMS)
                    : "-"}
                </TableCell>
                <TableCell sx={{ fontSize: "0.75rem" }}>
                  {row.USUARIO_PICKING || "-"}
                </TableCell>
                <TableCell sx={{ fontSize: "0.75rem" }}>
                  {row.DETALLE_GESTION || "-"}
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
