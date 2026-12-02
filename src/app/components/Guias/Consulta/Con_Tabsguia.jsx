"use client";

import React, {
  useState,
  useCallback,
  useMemo,
  useRef,
  useEffect,
} from "react";
import {
  Box,
  Button,
  Typography,
  Paper,
  Tabs,
  Tab,
  Alert,
  CircularProgress,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  FormControl,
  Select,
  MenuItem,
  IconButton,
  Tooltip,
  Snackbar,
  Chip,
} from "@mui/material";

import { Conexion } from "@/conexion";
import {
  Package,
  Plus,
  Search,
  X,
  Edit,
  Save,
  Info,
  Trash2,
} from "lucide-react";
import { formatoDinero } from "@/app/utils/formatoDinero";

// Componente para editar celdas de factura con funcionalidad de búsqueda y validación
const CeldaFacturaEditable = React.memo(
  ({
    factura,
    onFacturaChange,
    onBuscarFactura,
    cargando,
    onAgregarFila,
    onMostrarNotificacion,
    indice,
    errorFactura,
    facturasDisponibles = [],
    facturasEnTabla = [],
    modoLectura = false,
    onIniciarEdicion,
  }) => {
    // Estados para manejar el valor temporal y la interfaz
    const [valorTemporal, setValorTemporal] = useState(factura);
    const [abrirDropdown, setAbrirDropdown] = useState(false);
    const [ultimaBusqueda, setUltimaBusqueda] = useState(null);
    const [editando, setEditando] = useState(false);
    const timeoutRef = useRef(null);

    // Filtra las facturas disponibles excluyendo las ya agregadas en la tabla
    const facturasDisponiblesFiltradas = useMemo(() => {
      if (modoLectura) return [];

      const facturasYaAgregadas = facturasEnTabla
        .filter((f, idx) => idx !== indice && f.FACTURA && f.FACTURA.trim())
        .map((f) => f.FACTURA.trim().toUpperCase());

      return facturasDisponibles.filter((f) => {
        if (!f.factura || !f.factura.toString().trim()) return false;
        const facturaStr = f.factura.toString().toUpperCase();
        return !facturasYaAgregadas.includes(facturaStr);
      });
    }, [facturasDisponibles, facturasEnTabla, indice, modoLectura]);

    // Filtra las facturas según el texto ingresado
    const facturasFiltradas = useMemo(() => {
      if (!valorTemporal) return facturasDisponiblesFiltradas;
      return facturasDisponiblesFiltradas.filter(
        (f) =>
          f.factura &&
          f.factura
            .toString()
            .toLowerCase()
            .includes(valorTemporal.toLowerCase())
      );
    }, [valorTemporal, facturasDisponiblesFiltradas]);

    // Efecto para manejar la adición automática de filas después de verificar una factura
    useEffect(() => {
      if (!cargando && ultimaBusqueda && !errorFactura) {
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }

        timeoutRef.current = setTimeout(() => {
          onAgregarFila();
          if (onMostrarNotificacion) {
            onMostrarNotificacion(
              "Factura verificada y nueva fila agregada",
              "success"
            );
          }
          setUltimaBusqueda(null);
        }, 200);
      }

      if (!cargando && ultimaBusqueda && errorFactura) {
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
        setUltimaBusqueda(null);
      }

      return () => {
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
      };
    }, [
      cargando,
      errorFactura,
      ultimaBusqueda,
      onAgregarFila,
      onMostrarNotificacion,
    ]);

    // Maneja la selección de una factura del dropdown
    const handleSeleccionarFactura = (facturaSeleccionada) => {
      setValorTemporal(facturaSeleccionada);
      onBuscarFactura(facturaSeleccionada, indice);
      setAbrirDropdown(false);
      setUltimaBusqueda(facturaSeleccionada);
    };

    // Maneja el evento blur del campo de texto
    const handleBlur = useCallback(() => {
      setEditando(false);
      if (valorTemporal !== factura) {
        onFacturaChange(valorTemporal);
      }
      setTimeout(() => setAbrirDropdown(false), 200);
    }, [valorTemporal, factura, onFacturaChange]);

    // Maneja las teclas presionadas en el campo de texto
    const handleKeyDown = useCallback(
      (e) => {
        if (e.key === "Enter") {
          const valorEnMayusculas = valorTemporal.toUpperCase();
          setValorTemporal(valorEnMayusculas);

          handleBlur();
          if (valorEnMayusculas.trim()) {
            setUltimaBusqueda(valorEnMayusculas.trim());
            onBuscarFactura(valorEnMayusculas.trim(), indice);
          }
        }
      },
      [valorTemporal, handleBlur, onBuscarFactura, indice]
    );

    // Modo lectura: solo muestra el texto sin capacidad de edición
    if (modoLectura) {
      return (
        <Typography
          variant="body2"
          sx={{
            fontSize: "13px",
            padding: "4px 2px",
            height: "24px",
            display: "flex",
            alignItems: "center",
            whiteSpace: "nowrap",
          }}
        >
          {factura || "-"}
        </Typography>
      );
    }

    // Modo edición: campo de texto con funcionalidad completa
    return (
      <Box sx={{ position: "relative", width: "100%" }}>
        <TextField
          value={valorTemporal}
          onChange={(e) => {
            setValorTemporal(e.target.value);
            if (e.target.value && facturasDisponiblesFiltradas.length > 0) {
              setAbrirDropdown(true);
            }
          }}
          onFocus={() => {
            setEditando(true);
            if (facturasDisponiblesFiltradas.length > 0) {
              setAbrirDropdown(true);
            }
          }}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          disabled={cargando}
          size="small"
          variant="standard"
          sx={{
            width: "100%",
            "& .MuiInputBase-input": {
              padding: "2px 1px",
              fontSize: "13px",
              height: "24px",
              textTransform: "uppercase",
              backgroundColor: errorFactura ? "#fef2f2" : "transparent",
            },
            "&:hover": {
              backgroundColor: editando ? "transparent" : "#f8fafc",
            },
          }}
          placeholder={
            facturasDisponiblesFiltradas.length > 0
              ? "N° factura."
              : "N° factura."
          }
          slotProps={{
            input: {
              disableUnderline: !editando,
              endAdornment: cargando ? (
                <CircularProgress size={14} />
              ) : facturasDisponiblesFiltradas.length > 0 ? (
                <Search
                  size={14}
                  style={{ cursor: "pointer" }}
                  onClick={() => {
                    setAbrirDropdown(!abrirDropdown);
                    setEditando(!abrirDropdown);
                  }}
                />
              ) : null,
            }
          }}
        />

        {/* Dropdown con facturas disponibles */}
        {abrirDropdown && facturasFiltradas.length > 0 && (
          <Paper
            sx={{
              position: "absolute",
              top: "100%",
              left: 0,
              right: 0,
              zIndex: 9999,
              maxHeight: 200,
              overflow: "auto",
              mt: 0.5,
              border: "1px solid #e0e0e0",
              boxShadow: "0 4px 20px rgba(0,0,0,0.25)",
              backgroundColor: "white",
              "&::before": {
                content: '""',
                position: "absolute",
                top: "-5px",
                left: "10px",
                width: "10px",
                height: "10px",
                backgroundColor: "white",
                borderLeft: "1px solid #e0e0e0",
                borderTop: "1px solid #e0e0e0",
                transform: "rotate(45deg)",
              },
            }}
          >
            <Box sx={{ p: 0.5 }}>
              <Typography
                variant="caption"
                sx={{
                  display: "block",
                  px: 1,
                  py: 0.5,
                  color: "text.secondary",
                  fontSize: "0.7rem",
                }}
              >
                Facturas disponibles ({facturasFiltradas.length}):
                {facturasDisponiblesFiltradas.length <
                  facturasDisponibles.length && (
                  <span style={{ color: "#f59e0b", marginLeft: "4px" }}>
                    (
                    {facturasDisponibles.length -
                      facturasDisponiblesFiltradas.length}{" "}
                    ya agregadas)
                  </span>
                )}
              </Typography>

              {facturasFiltradas.map((f, idx) => (
                <Button
                  key={idx}
                  fullWidth
                  onClick={() => {
                    handleSeleccionarFactura(f.factura);
                    setEditando(false);
                  }}
                  sx={{
                    justifyContent: "flex-start",
                    textAlign: "left",
                    py: 0.5,
                    px: 1,
                    fontSize: "0.75rem",
                    minHeight: "auto",
                    "&:hover": {
                      backgroundColor: "#f5f5f5",
                    },
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{ fontWeight: 500 }}
                  >
                    {f.factura}
                  </Typography>
                </Button>
              ))}
            </Box>
          </Paper>
        )}
      </Box>
    );
  }
);
CeldaFacturaEditable.displayName = "CeldaFacturaEditableConsulta";

// Componente para celdas editables de empaque (cantidad, descripción, kilos)
const CeldaEmpaqueEditable = React.memo(
  ({
    value,
    onValueChange,
    type = "text",
    placeholder = "",
    multiline = false,
    onAgregarFila,
    isKilosField = false,
    onMostrarNotificacion,
    modoLectura = false,
  }) => {
    const [valorTemporal, setValorTemporal] = useState(value || "");
    const [editando, setEditando] = useState(false);

    // Modo lectura: solo muestra el valor
    if (modoLectura) {
      return (
        <Typography
          variant="body2"
          sx={{
            fontSize: "13px",
            padding: "2px 1px",
            height: multiline ? "auto" : "24px",
            display: "flex",
            alignItems: "center",
            whiteSpace: multiline ? "pre-wrap" : "nowrap",
          }}
        >
          {value || placeholder}
        </Typography>
      );
    }

    // Maneja el evento blur para guardar cambios
    const handleBlur = () => {
      setEditando(false);
      if (valorTemporal !== value) {
        onValueChange(valorTemporal);
      }
    };

    // Maneja las teclas presionadas
    const handleKeyDown = (e) => {
      if (e.key === "Enter") {
        handleBlur();
        if (isKilosField && valorTemporal && onAgregarFila) {
          setTimeout(() => {
            onAgregarFila();
            if (onMostrarNotificacion) {
              onMostrarNotificacion(
                "Nueva fila de empaque agregada",
                "success"
              );
            }
          }, 100);
        }
      }
      if (e.key === "Escape") {
        setValorTemporal(value || "");
        setEditando(false);
      }
    };

    // Renderiza el campo de texto editable
    return (
      <TextField
        value={valorTemporal}
        onChange={(e) => setValorTemporal(e.target.value)}
        onBlur={handleBlur}
        onFocus={() => setEditando(true)}
        onKeyDown={handleKeyDown}
        variant="standard"
        size="small"
        type={type}
        multiline={multiline}
        rows={multiline ? 1 : 1}
        placeholder={placeholder}
        sx={{
          width: "100%",
          "& .MuiInputBase-input": {
            padding: "2px 1px",
            fontSize: "13px",
            height: multiline ? "auto" : "24px",
          },
        }}
        slotProps={{
          input: {
            disableUnderline: !editando,
            sx: {
              fontSize: "13px",
              "&:hover": {
                backgroundColor: editando ? "transparent" : "#f8fafc",
              },
            },
          }
        }}
      />
    );
  }
);
CeldaEmpaqueEditable.displayName = "CeldaEmpaqueEditableConsulta";

// Tabla de empaques con funcionalidad CRUD
const TablaEmpaque = React.memo(
  ({
    empaques,
    onEmpaquesChange,
    onAgregarFilaEmpaque,
    onEliminarFilaEmpaque,
    onMostrarNotificacion,
    tiposEmpaque,
    modoEdicion = false,
  }) => {
    // Maneja cambios en las celdas de la tabla
    const handleCellChange = useCallback(
      (filaIndex, campo, nuevoValor) => {
        if (!modoEdicion) return;

        const nuevosEmpaques = [...empaques];
        const empaqueOriginal = nuevosEmpaques[filaIndex];

        nuevosEmpaques[filaIndex] = {
          ...empaqueOriginal,
          [campo]: nuevoValor,
        };

        onEmpaquesChange(nuevosEmpaques);
      },
      [empaques, onEmpaquesChange, modoEdicion]
    );

    // Maneja la eliminación de filas
    const handleEliminarFila = useCallback(
      (index) => {
        if (!modoEdicion) return;

        onEliminarFilaEmpaque(index);
        if (onMostrarNotificacion) {
          onMostrarNotificacion("Fila de empaque eliminada", "success");
        }
      },
      [onEliminarFilaEmpaque, onMostrarNotificacion, modoEdicion]
    );

    // Calcula totales de unidades y kilos
    const { totalUnidades, totalKilos } = useMemo(
      () => ({
        totalUnidades: empaques.reduce(
          (total, emp) => total + (parseFloat(emp.cantidad) || 0),
          0
        ),
        totalKilos: empaques.reduce(
          (total, emp) => total + (parseFloat(emp.kilos) || 0),
          0
        ),
      }),
      [empaques]
    );

    // Opciones de tipos de empaque (valores por defecto si no hay datos)
    const opcionesEmpaque = useMemo(() => {
      if (!tiposEmpaque || tiposEmpaque.length === 0) {
        return [
          { id: 19, nombre: "CAJAS" },
          { id: 20, nombre: "LIOS" },
          { id: 21, nombre: "ROLLOS" },
          { id: 22, nombre: "SACOS" },
          { id: 23, nombre: "TEJAS" },
          { id: 24, nombre: "PAQUETES" },
          { id: 25, nombre: "PAQUETE" },
          { id: 26, nombre: "CAJA" },
          { id: 27, nombre: "ROLLO" },
          { id: 28, nombre: "LIO." },
          { id: 29, nombre: "MALLA" },
          { id: 30, nombre: "VINICRYL" },
          { id: 31, nombre: "BULTO" },
          { id: 32, nombre: "EXHIBIDOR" },
          { id: 33, nombre: "IMPERCERCAS" },
          { id: 34, nombre: "PLATON" },
          { id: 35, nombre: "COCHE" },
          { id: 36, nombre: "CUÑETE" },
          { id: 37, nombre: "UNIDAD" },
        ];
      }

      return tiposEmpaque.map((tipo) => ({
        id: tipo.idtipoempaque || tipo.id || tipo.codigo,
        nombre: tipo.nomempaque || tipo.nombre || tipo.tipo,
      }));
    }, [tiposEmpaque]);

    return (
      <Box>
        <TableContainer
          component={Paper}
          sx={{ border: "1px solid #e5e7eb", borderRadius: 1 }}
        >
          <Table
            size="small"
            sx={{ "& .MuiTableCell-root": { py: 0.5 } }}
          >
            <TableHead sx={{ backgroundColor: "#f8fafc" }}>
              <TableRow>
                <TableCell
                  sx={{
                    fontWeight: 600,
                    fontSize: "0.75rem",
                    width: "12%",
                    borderRight: "1px solid #e5e7eb",
                  }}
                >
                  CANT.
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 600,
                    fontSize: "0.75rem",
                    width: "18%",
                    borderRight: "1px solid #e5e7eb",
                  }}
                >
                  EMPAQUE
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 600,
                    fontSize: "0.75rem",
                    width: "50%",
                    borderRight: "1px solid #e5e7eb",
                  }}
                >
                  DESCRIPCIÓN
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 600,
                    fontSize: "0.75rem",
                    width: "12%",
                    borderRight: "1px solid #e5e7eb",
                  }}
                >
                  KILOS
                </TableCell>
                <TableCell
                  sx={{
                    fontWeight: 600,
                    fontSize: "0.75rem",
                    width: "8%",
                    textAlign: "center",
                  }}
                >
                  ACCIÓN
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {empaques.map((empaque, index) => (
                <TableRow
                  key={index}
                  sx={{
                    backgroundColor:
                      modoEdicion && index === empaques.length - 1
                        ? "#f0fdf4"
                        : "white",
                    "&:hover": { backgroundColor: "#f8fafc" },
                  }}
                >
                  <TableCell sx={{ borderRight: "1px solid #e5e7eb" }}>
                    <CeldaEmpaqueEditable
                      value={empaque.cantidad}
                      onValueChange={(nuevoValor) =>
                        handleCellChange(index, "cantidad", nuevoValor)
                      }
                      type="number"
                      placeholder="0"
                      onMostrarNotificacion={onMostrarNotificacion}
                      modoLectura={!modoEdicion}
                    />
                  </TableCell>

                  <TableCell sx={{ borderRight: "1px solid #e5e7eb" }}>
                    {modoEdicion ? (
                      <FormControl
                        fullWidth
                        size="small"
                        variant="standard"
                      >
                        <Select
                          value={empaque.idTipo || ""}
                          onChange={(e) => {
                            const idTipoSeleccionado = e.target.value;
                            const tipoSeleccionado = opcionesEmpaque.find(
                              (t) => String(t.id) === String(idTipoSeleccionado)
                            );

                            const nuevosEmpaques = [...empaques];
                            nuevosEmpaques[index] = {
                              ...nuevosEmpaques[index],
                              idTipo: idTipoSeleccionado,
                              tipo: tipoSeleccionado?.nombre || "",
                            };
                            onEmpaquesChange(nuevosEmpaques);
                          }}
                          displayEmpty
                          disableUnderline
                          sx={{
                            fontSize: "13px",
                            "& .MuiSelect-select": {
                              padding: "2px 1px",
                              fontSize: "13px",
                            },
                          }}
                        >
                          <MenuItem value="">
                            <em>SELECCIONAR</em>
                          </MenuItem>
                          {opcionesEmpaque.map((opcion) => (
                            <MenuItem
                              key={opcion.id}
                              value={opcion.id}
                              sx={{ fontSize: "13px" }}
                            >
                              {opcion.nombre}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    ) : (
                      <Typography
                        variant="body2"
                        sx={{
                          fontSize: "13px",
                          padding: "2px 1px",
                          height: "24px",
                          display: "flex",
                          alignItems: "center",
                        }}
                      >
                        {empaque.tipo || "-"}
                      </Typography>
                    )}
                  </TableCell>

                  <TableCell sx={{ borderRight: "1px solid #e5e7eb" }}>
                    <CeldaEmpaqueEditable
                      value={empaque.descripcion}
                      onValueChange={(nuevoValor) =>
                        handleCellChange(index, "descripcion", nuevoValor)
                      }
                      multiline
                      placeholder="Descripción..."
                      onMostrarNotificacion={onMostrarNotificacion}
                      modoLectura={!modoEdicion}
                    />
                  </TableCell>

                  <TableCell sx={{ borderRight: "1px solid #e5e7eb" }}>
                    <CeldaEmpaqueEditable
                      value={empaque.kilos}
                      onValueChange={(nuevoValor) =>
                        handleCellChange(index, "kilos", nuevoValor)
                      }
                      type="number"
                      placeholder="0.00"
                      onAgregarFila={modoEdicion ? onAgregarFilaEmpaque : null}
                      isKilosField={modoEdicion}
                      onMostrarNotificacion={onMostrarNotificacion}
                      modoLectura={!modoEdicion}
                    />
                  </TableCell>

                  <TableCell sx={{ textAlign: "center" }}>
                    {modoEdicion
                      ? index > 0 && (
                          <Tooltip title="Eliminar fila">
                            <IconButton
                              size="small"
                              onClick={() => handleEliminarFila(index)}
                              color="error"
                              sx={{ p: 0.25 }}
                            >
                              <Trash2 size={12} />
                            </IconButton>
                          </Tooltip>
                        )
                      : null}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        <Box
          sx={{
            mt: 1,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Tooltip
            title={
              modoEdicion
                ? "Haga clic en cualquier celda para editar • Presione Enter en kilos para nueva fila"
                : "Modo lectura activo"
            }
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
              <Info
                size={12}
                color="#6b7280"
              />
              <Typography
                variant="caption"
                sx={{
                  color: "text.secondary"
                }}
              >
                {modoEdicion
                  ? "Enter en kilos crea nueva fila • Click en 🗑️ para eliminar"
                  : "Active el modo edición desde el botón 'Editar'"}
              </Typography>
            </Box>
          </Tooltip>

          {(totalUnidades > 0 || totalKilos > 0) && (
            <Box sx={{ display: "flex", gap: 2 }}>
              <Typography
                variant="caption"
                sx={{
                  color: "text.secondary"
                }}
              >
                Unidades: <strong>{totalUnidades}</strong>
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: "text.secondary"
                }}
              >
                Kilos: <strong>{totalKilos.toFixed(2)} kg</strong>
              </Typography>
            </Box>
          )}
        </Box>
      </Box>
    );
  }
);
TablaEmpaque.displayName = "TablaEmpaqueConsulta";

// Componente principal de pestañas para gestionar facturas y empaques
const TabsGuia = React.memo(
  ({
    tabActivo,
    setTabActivo,
    facturas,
    onBuscarPorFactura,
    onAgregarFila,
    onEliminarFila,
    cargandoFactura,
    errorFactura,
    empaques,
    onEmpaquesChange,
    onAgregarFilaEmpaque,
    onEliminarFilaEmpaque,
    facturasDisponibles = [],
    cargandoFacturasDisponibles = false,
    errorFacturasDisponibles = "",
    modoEdicionGlobal = false,
  }) => {
    // Estado para notificaciones
    const [notificacion, setNotificacion] = useState({
      open: false,
      mensaje: "",
      tipo: "success",
    });

    const modoEdicionFacturas = modoEdicionGlobal;
    const modoEdicionEmpaques = modoEdicionGlobal;

    // Estados para tipos de empaque
    const [tiposEmpaque, setTiposEmpaque] = useState([]);
    const [cargandoTipos, setCargandoTipos] = useState(false);

    // Obtiene los tipos de empaque desde la API
    const obtenerTiposEmpaque = useCallback(async () => {
      try {
        setCargandoTipos(true);

        const url = `${Conexion.url}/guias/tipo_empaque/`;

        const response = await fetch(url, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        });

        if (response.ok) {
          const data = await response.json();

          const tiposFormateados = [];

          if (Array.isArray(data)) {
            data.forEach((tipo) => {
              if (tipo.idtipoempaque && tipo.nomempaque) {
                tiposFormateados.push({
                  id: parseInt(tipo.idtipoempaque),
                  nombre: tipo.nomempaque,
                });
              }
            });
          }

          setTiposEmpaque(tiposFormateados);
          return tiposFormateados;
        } else {
          return [];
        }
      } catch (error) {
        return [];
      } finally {
        setCargandoTipos(false);
      }
    }, []);

    // Efecto para cargar tipos de empaque al montar el componente
    useEffect(() => {
      obtenerTiposEmpaque();
    }, [obtenerTiposEmpaque]);

    // Muestra notificaciones al usuario
    const mostrarNotificacion = useCallback((mensaje, tipo = "success") => {
      setNotificacion({ open: true, mensaje, tipo });
    }, []);

    // Cierra las notificaciones
    const cerrarNotificacion = useCallback(() => {
      setNotificacion((prev) => ({ ...prev, open: false }));
    }, []);

    // Maneja el cambio de pestaña
    const handleTabChange = useCallback(
      (e, v) => setTabActivo(v),
      [setTabActivo]
    );

    // Maneja la eliminación de filas de factura
    const handleEliminarFilaFactura = useCallback(
      (index) => {
        onEliminarFila(index);
        mostrarNotificacion("Fila de factura eliminada", "success");
      },
      [onEliminarFila, mostrarNotificacion]
    );

    // Maneja la adición de filas de factura
    const handleAgregarFilaFactura = useCallback(() => {
      onAgregarFila();
      mostrarNotificacion("Nueva fila de factura agregada", "success");
    }, [onAgregarFila, mostrarNotificacion]);

    // Filtra facturas disponibles excluyendo las ya agregadas
    const facturasDisponiblesFiltradas = useMemo(() => {
      const facturasYaAgregadas = facturas
        .filter((f) => f.FACTURA && f.FACTURA.trim())
        .map((f) => f.FACTURA.trim().toUpperCase());

      return facturasDisponibles.filter((f) => {
        if (!f.factura || !f.factura.toString().trim()) return false;
        const facturaStr = f.factura.toString().toUpperCase();
        return !facturasYaAgregadas.includes(facturaStr);
      });
    }, [facturasDisponibles, facturas]);

    return (
      <Paper sx={{ p: 1.5, borderRadius: 2 }}>
        <Snackbar
          open={notificacion.open}
          autoHideDuration={3000}
          onClose={cerrarNotificacion}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
          sx={{
            "& .MuiSnackbar-root": {
              bottom: 24,
              right: 24,
            },
          }}
        >
          <Alert
            onClose={cerrarNotificacion}
            severity={notificacion.tipo}
            variant="filled"
            sx={{
              width: "100%",
              boxShadow: 3,
            }}
          >
            {notificacion.mensaje}
          </Alert>
        </Snackbar>

        <Box sx={{ borderBottom: 1, borderColor: "divider", mb: 1.5 }}>
          <Tabs
            value={tabActivo}
            onChange={handleTabChange}
            variant="fullWidth"
            sx={{ minHeight: 36 }}
          >
            <Tab
              value="facturas"
              label="Facturas"
              sx={{ minHeight: 36, fontSize: "0.8rem", py: 0.5 }}
            />
            <Tab
              value="empaque"
              label={
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 0.5,
                    fontSize: "0.8rem",
                  }}
                >
                  <Package size={12} />
                  Empaque
                </Box>
              }
              sx={{ minHeight: 36, py: 0.5 }}
            />
          </Tabs>
        </Box>

        {/* Pestaña de Facturas */}
        {tabActivo === "facturas" && (
          <Box>
            {facturasDisponiblesFiltradas.length > 0 && (
              <Box sx={{ mb: 2 }}>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 1,
                  }}
                >
                  <Typography
                    variant="subtitle2"
                    sx={{ fontWeight: 600, fontSize: "0.65rem" }}
                  >
                    FACTURAS DISPONIBLES ({facturasDisponiblesFiltradas.length})
                    {facturasDisponiblesFiltradas.length <
                      facturasDisponibles.length && (
                      <Typography
                        component="span"
                        variant="caption"
                        sx={{ color: "#f59e0b", ml: 1 }}
                      >
                        (
                        {facturasDisponibles.length -
                          facturasDisponiblesFiltradas.length}{" "}
                        ya agregadas)
                      </Typography>
                    )}
                  </Typography>

                  {cargandoFacturasDisponibles && (
                    <CircularProgress size={12} />
                  )}
                </Box>

                {errorFacturasDisponibles ? (
                  <Alert
                    severity="error"
                    sx={{ mb: 1, py: 0.5 }}
                  >
                    {errorFacturasDisponibles}
                  </Alert>
                ) : (
                  <Box
                    sx={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: 0.5,
                      mb: 1,
                      p: 1,
                      border: "1px dashed #e0e0e0",
                      borderRadius: 1,
                      backgroundColor: "#f9fafb",
                    }}
                  >
                    {facturasDisponiblesFiltradas
                      .slice(0, 8)
                      .map((factura, idx) => (
                        <Chip
                          key={idx}
                          size="small"
                          label={factura.factura}
                          sx={{
                            fontSize: "0.6rem",
                            height: "20px",
                            backgroundColor: "#f0fdf4",
                            border: "1px solid #d1d5db",
                            cursor: "default",
                            "&:hover": {
                              backgroundColor: "#f0fdf4",
                            },
                            "& .MuiChip-label": {
                              px: 1,
                              py: 0.25,
                            },
                          }}
                        />
                      ))}

                    {facturasDisponiblesFiltradas.length > 8 && (
                      <Typography
                        variant="caption"
                        sx={{
                          color: "text.secondary",
                          alignSelf: "center",
                          ml: 1
                        }}>
                        +{facturasDisponiblesFiltradas.length - 8} más
                      </Typography>
                    )}
                  </Box>
                )}

                <Typography
                  variant="caption"
                  sx={{
                    color: "text.secondary",
                    display: "block",
                    mb: 1,
                    fontSize: "0.7rem"
                  }}>
                  Vista de facturas disponibles (solo consulta)
                </Typography>
              </Box>
            )}

            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 1,
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Typography
                  variant="subtitle2"
                  sx={{ fontWeight: 600, fontSize: "0.85rem" }}
                >
                  FACTURAS SELECCIONADAS (
                  {facturas.filter((f) => f.FACTURA.trim()).length})
                </Typography>

                {modoEdicionFacturas && (
                  <Chip
                    label="MODO EDICIÓN"
                    size="small"
                    color="primary"
                    variant="outlined"
                    sx={{ fontSize: "0.6rem", height: "20px" }}
                  />
                )}
              </Box>

              {modoEdicionFacturas && (
                <Tooltip title="Agregar fila manualmente">
                  <IconButton
                    size="small"
                    onClick={handleAgregarFilaFactura}
                    disabled={cargandoFactura}
                    sx={{ p: 0.5 }}
                  >
                    <Plus size={14} />
                  </IconButton>
                </Tooltip>
              )}
            </Box>

            {errorFactura && (
              <Alert
                severity="error"
                sx={{
                  mb: 1,
                  py: 0.5,
                  "& .MuiAlert-message": { fontSize: "0.8rem" },
                }}
              >
                {errorFactura}
              </Alert>
            )}

            <Box
              sx={{
                border: "1px solid #E5E7EB",
                borderRadius: 1,
                overflow: "visible",
                position: "relative",
              }}
            >
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  fontSize: "13px",
                  position: "relative",
                  zIndex: 1,
                }}
              >
                <thead style={{ background: "#F8FAFC" }}>
                  <tr>
                    <th
                      style={{
                        textAlign: "left",
                        padding: "6px 8px",
                        width: "28%",
                        fontSize: "0.75rem",
                        fontWeight: 600,
                      }}
                    >
                      FACTURA
                    </th>
                    <th
                      style={{
                        textAlign: "left",
                        padding: "6px 8px",
                        width: "23%",
                        fontSize: "0.75rem",
                        fontWeight: 600,
                      }}
                    >
                      PEDIDO
                    </th>
                    <th
                      style={{
                        textAlign: "left",
                        padding: "6px 8px",
                        width: "23%",
                        fontSize: "0.75rem",
                        fontWeight: 600,
                      }}
                    >
                      FECHA
                    </th>
                    <th
                      style={{
                        textAlign: "right",
                        padding: "6px 8px",
                        width: "18%",
                        fontSize: "0.75rem",
                        fontWeight: 600,
                      }}
                    >
                      VALOR
                    </th>
                    <th
                      style={{
                        textAlign: "center",
                        padding: "6px 4px",
                        width: "8%",
                        fontSize: "0.75rem",
                        fontWeight: 600,
                      }}
                    >
                      ACCIÓN
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {facturas.map((f, i) => (
                    <tr
                      key={i}
                      style={{
                        background:
                          modoEdicionFacturas && i === facturas.length - 1
                            ? "#F0FDF4"
                            : "#FFFFFF",
                        borderTop: i > 0 ? "1px solid #E5E7EB" : "none",
                      }}
                    >
                      <td style={{ padding: "2px 4px", position: "relative" }}>
                        <CeldaFacturaEditable
                          factura={f.FACTURA}
                          onFacturaChange={() => {}}
                          onBuscarFactura={(factura) =>
                            onBuscarPorFactura(factura, i)
                          }
                          onAgregarFila={onAgregarFila}
                          cargando={cargandoFactura}
                          onMostrarNotificacion={mostrarNotificacion}
                          indice={i}
                          errorFactura={errorFactura}
                          facturasDisponibles={facturasDisponibles}
                          facturasEnTabla={facturas}
                          modoLectura={!modoEdicionFacturas}
                        />
                      </td>
                      <td style={{ padding: "6px 8px", fontSize: "13px" }}>
                        {f.PEDIDO || "-"}
                      </td>
                      <td style={{ padding: "6px 8px", fontSize: "13px" }}>
                        {f.FECHA_DESPACHO
                          ? new Date(f.FECHA_DESPACHO).toLocaleDateString()
                          : "-"}
                      </td>
                      <td
                        style={{
                          padding: "6px 8px",
                          textAlign: "right",
                          fontWeight: 600,
                          fontSize: "13px",
                        }}
                      >
                        {f.PRECIO_TOTAL
                          ? formatoDinero(f.PRECIO_TOTAL)
                          : "-"}
                      </td>
                      <td style={{ padding: "2px 4px", textAlign: "center" }}>
                        {modoEdicionFacturas
                          ? i > 0 && (
                              <Tooltip title="Eliminar fila">
                                <IconButton
                                  size="small"
                                  onClick={() => handleEliminarFilaFactura(i)}
                                  color="error"
                                  sx={{ p: 0.25 }}
                                >
                                  <Trash2 size={12} />
                                </IconButton>
                              </Tooltip>
                            )
                          : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Box>

            <Typography
              variant="caption"
              sx={{
                color: "text.secondary",
                mt: 0.5,
                display: "block",
                fontSize: "0.7rem"
              }}>
              {modoEdicionFacturas
                ? "Click en el campo factura para ver disponibles • Enter busca automáticamente • Click en 🗑️ para eliminar"
                : "Active el modo edición desde el botón 'Editar' para modificar"}
            </Typography>
          </Box>
        )}

        {/* Pestaña de Empaque */}
        {tabActivo === "empaque" && (
          <>
            {cargandoTipos && (
              <Box sx={{ display: "flex", justifyContent: "center", py: 2 }}>
                <CircularProgress size={20} />
                <Typography
                  variant="caption"
                  sx={{ ml: 1 }}
                >
                  Cargando tipos de empaque...
                </Typography>
              </Box>
            )}

            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 1,
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Typography
                  variant="subtitle2"
                  sx={{ fontWeight: 600, fontSize: "0.85rem" }}
                >
                  EMPAQUES
                </Typography>

                {modoEdicionEmpaques && (
                  <Chip
                    label="MODO EDICIÓN"
                    size="small"
                    color="primary"
                    variant="outlined"
                    sx={{ fontSize: "0.6rem", height: "20px" }}
                  />
                )}
              </Box>

              {modoEdicionEmpaques && (
                <Tooltip title="Agregar fila de empaque">
                  <IconButton
                    size="small"
                    onClick={onAgregarFilaEmpaque}
                    sx={{ p: 0.5 }}
                  >
                    <Plus size={14} />
                  </IconButton>
                </Tooltip>
              )}
            </Box>

            <TablaEmpaque
              empaques={empaques}
              onEmpaquesChange={onEmpaquesChange}
              onAgregarFilaEmpaque={onAgregarFilaEmpaque}
              onEliminarFilaEmpaque={onEliminarFilaEmpaque}
              onMostrarNotificacion={mostrarNotificacion}
              tiposEmpaque={tiposEmpaque}
              modoEdicion={modoEdicionEmpaques}
            />
          </>
        )}
      </Paper>
    );
  }
);
TabsGuia.displayName = "TabsGuiaConsulta";

export default TabsGuia;
