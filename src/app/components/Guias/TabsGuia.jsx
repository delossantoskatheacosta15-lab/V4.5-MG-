"use client";

import React, { useState, useCallback, useMemo, useRef } from "react";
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
} from "@mui/material";

import { Package, Plus, Search, Info, Trash2 } from "lucide-react";
import { formatoDinero } from "@/app/utils/formatoDinero";

// ✅ Componente de celda factura con dropdown y validación de duplicados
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
    facturasEnTabla = [], // Todas las facturas en la tabla
  }) => {
    const [valorTemporal, setValorTemporal] = useState(factura);
    const [abrirDropdown, setAbrirDropdown] = useState(false);
    const [ultimaBusqueda, setUltimaBusqueda] = useState(null);
    const timeoutRef = useRef(null);

    // ✅ Filtrar facturas disponibles excluyendo las ya agregadas (excepto la actual)
    const facturasDisponiblesFiltradas = useMemo(() => {
      // Obtener todas las facturas ya agregadas (excepto la fila actual)
      const facturasYaAgregadas = facturasEnTabla
        .filter((f, idx) => idx !== indice && f.FACTURA && f.FACTURA.trim())
        .map((f) => f.FACTURA.trim().toUpperCase());

      // Filtrar disponibles excluyendo las ya agregadas
      return facturasDisponibles.filter((f) => {
        if (!f.factura || !f.factura.toString().trim()) return false;
        const facturaStr = f.factura.toString().toUpperCase();
        return !facturasYaAgregadas.includes(facturaStr);
      });
    }, [facturasDisponibles, facturasEnTabla, indice]);

    // ✅ Filtrar por texto de búsqueda
    const facturasFiltradas = useMemo(() => {
      if (!valorTemporal) return facturasDisponiblesFiltradas;
      return facturasDisponiblesFiltradas.filter(
        (f) =>
          f.factura &&
          f.factura
            .toString()
            .toLowerCase()
            .includes(valorTemporal.toLowerCase()),
      );
    }, [valorTemporal, facturasDisponiblesFiltradas]);

    // Effecto para cuando la búsqueda está bien
    React.useEffect(() => {
      if (!cargando && ultimaBusqueda && !errorFactura) {
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }

        timeoutRef.current = setTimeout(() => {
          onAgregarFila();
          if (onMostrarNotificacion) {
            onMostrarNotificacion(
              "Factura verificada y nueva fila agregada",
              "success",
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

    const handleSeleccionarFactura = (facturaSeleccionada) => {
      setValorTemporal(facturaSeleccionada);
      onBuscarFactura(facturaSeleccionada, indice);
      setAbrirDropdown(false);
      setUltimaBusqueda(facturaSeleccionada);
    };

    const handleBlur = useCallback(() => {
      if (valorTemporal !== factura) {
        onFacturaChange(valorTemporal);
      }
      setTimeout(() => setAbrirDropdown(false), 200);
    }, [valorTemporal, factura, onFacturaChange]);

    // Maneja teclas especiales como ENTER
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
      [valorTemporal, handleBlur, onBuscarFactura, indice],
    );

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
              padding: "4px 2px",
              fontSize: "13px",
              height: "24px",
              textTransform: "uppercase",
              backgroundColor: errorFactura ? "#fef2f2" : "transparent",
            },
          }}
          placeholder={
            facturasDisponiblesFiltradas.length > 0
              ? "N° factura."
              : "N° factura."
          }
          slotProps={{
            input: {
              disableUnderline: true,
              endAdornment: cargando ? (
                <CircularProgress size={14} />
              ) : facturasDisponiblesFiltradas.length > 0 ? (
                <Search
                  size={14}
                  style={{ cursor: "pointer" }}
                  onClick={() => setAbrirDropdown(!abrirDropdown)}
                />
              ) : null,
            }
          }}
        />

        {/* DROPDOWN CON FACTURAS DISPONIBLES */}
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
                  onClick={() => handleSeleccionarFactura(f.factura)}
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
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {f.factura}
                  </Typography>
                </Button>
              ))}
            </Box>
          </Paper>
        )}
      </Box>
    );
  },
);
CeldaFacturaEditable.displayName = "CeldaFacturaEditable";

// COMPONENTE PARA CELDA EDITABLE DE EMPAQUE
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
  }) => {
    const [valorTemporal, setValorTemporal] = useState(value || "");
    const [editando, setEditando] = useState(false);

    const handleBlur = () => {
      setEditando(false);
      if (valorTemporal !== value) {
        onValueChange(valorTemporal);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === "Enter") {
        handleBlur();
        // Auto-crear nueva fila si es campo de kilos y tiene valor
        if (isKilosField && valorTemporal && onAgregarFila) {
          setTimeout(() => {
            onAgregarFila();
            if (onMostrarNotificacion) {
              onMostrarNotificacion(
                "Nueva fila de empaque agregada",
                "success",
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
  },
);
CeldaEmpaqueEditable.displayName = "CeldaEmpaqueEditable";

// COMPONENTE DE LA TABLA DE EMPAQUE (ACTUALIZADO - SIN MOSTRAR ID)
const TablaEmpaque = React.memo(
  ({
    empaques,
    onEmpaquesChange,
    onAgregarFilaEmpaque,
    onEliminarFilaEmpaque,
    onMostrarNotificacion,
    tiposEmpaque,
  }) => {
    const handleCellChange = useCallback(
      (filaIndex, campo, nuevoValor) => {
        const nuevosEmpaques = [...empaques];
        nuevosEmpaques[filaIndex] = {
          ...nuevosEmpaques[filaIndex],
          [campo]: nuevoValor,
        };

        // ✅ SI CAMBIA EL TIPO, ACTUALIZAR TAMBIÉN EL idTipo SI ESTÁ DISPONIBLE
        if (campo === "tipo" && tiposEmpaque && tiposEmpaque.length > 0) {
          // El hook entrega { nomempaque, idtipoempaque }; conservar compatibilidad
          // con componentes que usen la forma genérica { nombre, id }.
          const obtenerNombre = (tipo) => tipo.nomempaque ?? tipo.nombre ?? "";
          const obtenerId = (tipo) => tipo.idtipoempaque ?? tipo.id;
          const nombreBuscado = String(nuevoValor ?? "");
          let tipoSeleccionado = tiposEmpaque.find(
            (tipo) => obtenerNombre(tipo) === nombreBuscado,
          );

          // Si no encuentra exacto y termina con punto, buscar sin punto
          if (!tipoSeleccionado && nombreBuscado.endsWith(".")) {
            const nombreSinPunto = nombreBuscado.slice(0, -1);
            tipoSeleccionado = tiposEmpaque.find(
              (tipo) => obtenerNombre(tipo) === nombreSinPunto,
            );
          }

          // Si no encuentra, buscar sin considerar mayúsculas
          if (!tipoSeleccionado) {
            tipoSeleccionado = tiposEmpaque.find(
              (tipo) =>
                obtenerNombre(tipo).toLowerCase() ===
                nombreBuscado.toLowerCase(),
            );
          }

          if (tipoSeleccionado) {
            nuevosEmpaques[filaIndex].idTipo = String(
              obtenerId(tipoSeleccionado),
            );
            console.log(
              `🔍 Tipo "${nombreBuscado}" → ID: ${obtenerId(tipoSeleccionado)}`,
            );
          } else {
            console.warn(`⚠️ No se encontró ID para tipo: "${nombreBuscado}"`);
            nuevosEmpaques[filaIndex].idTipo = "";
          }
        }

        onEmpaquesChange(nuevosEmpaques);
      },
      [empaques, onEmpaquesChange, tiposEmpaque],
    );

    const handleEliminarFila = useCallback(
      (index) => {
        onEliminarFilaEmpaque(index);
        if (onMostrarNotificacion) {
          onMostrarNotificacion("Fila de empaque eliminada", "success");
        }
      },
      [onEliminarFilaEmpaque, onMostrarNotificacion],
    );

    const { totalUnidades, totalKilos } = useMemo(
      () => ({
        totalUnidades: empaques.reduce(
          (total, emp) => total + (parseFloat(emp.cantidad) || 0),
          0,
        ),
        totalKilos: empaques.reduce(
          (total, emp) => total + (parseFloat(emp.kilos) || 0),
          0,
        ),
      }),
      [empaques],
    );

    // ✅ Obtener opciones de empaque desde tiposEmpaque
    const opcionesEmpaque = useMemo(() => {
      if (!tiposEmpaque || tiposEmpaque.length === 0) {
        // Fallback a opciones por defecto si no hay tipos cargados
        return [
          "CAJAS",
          "LIOS",
          "ROLLOS",
          "SACOS",
          "TEJAS",
          "PAQUETES",
          "PAQUETE",
          "CAJA",
          "ROLLO",
          "LIO.",
          "MALLA",
          "VINICRYL",
          "BULTO",
          "EXHIBIDOR",
          "IMPERCERCAS",
          "PLATON",
          "COCHE",
          "CUÑETE",
          "UNIDAD",
        ];
      }

      // El hook entrega nomempaque desde el backend; nombre queda como alias compatible.
      return tiposEmpaque
        .map((tipo) => tipo.nomempaque ?? tipo.nombre ?? "")
        .filter(Boolean);
    }, [tiposEmpaque]);

    return (
      <Box>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 1.5,
          }}
        >
          <Typography
            variant="subtitle1"
            sx={{ fontWeight: 600, color: "#374151", fontSize: "0.9rem" }}
          >
            INFORMACION EMPAQUE
          </Typography>
          <Tooltip title="Agregar fila">
            <IconButton
              size="small"
              onClick={() => {
                onAgregarFilaEmpaque();
                if (onMostrarNotificacion) {
                  onMostrarNotificacion(
                    "Nueva fila de empaque agregada",
                    "success",
                  );
                }
              }}
              sx={{ p: 0.5 }}
            >
              <Plus size={14} />
            </IconButton>
          </Tooltip>
        </Box>

        <TableContainer
          component={Paper}
          sx={{ border: "1px solid #e5e7eb", borderRadius: 1 }}
        >
          <Table size="small" sx={{ "& .MuiTableCell-root": { py: 0.5 } }}>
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
                      index === empaques.length - 1 ? "#f0fdf4" : "white",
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
                    />
                  </TableCell>

                  <TableCell sx={{ borderRight: "1px solid #e5e7eb" }}>
                    <FormControl fullWidth size="small" variant="standard">
                      <Select
                        value={empaque.tipo || ""}
                        onChange={(e) =>
                          handleCellChange(index, "tipo", e.target.value)
                        }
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
                        {/* ✅ SOLO MOSTRAR EL NOMBRE, NO EL ID */}
                        {opcionesEmpaque.map((opcion, idx) => (
                          <MenuItem
                            key={idx}
                            value={opcion}
                            sx={{ fontSize: "13px" }}
                          >
                            {opcion}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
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
                      onAgregarFila={onAgregarFilaEmpaque}
                      isKilosField={true}
                      onMostrarNotificacion={onMostrarNotificacion}
                    />
                  </TableCell>

                  <TableCell sx={{ textAlign: "center" }}>
                    {index > 0 && (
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
                    )}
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
          <Tooltip title="Haga clic en cualquier celda para editar • Presione Enter en kilos para nueva fila">
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
              <Info size={12} color="#6b7280" />
              <Typography variant="caption" sx={{
                color: "text.secondary"
              }}>
                Enter en kilos crea nueva fila • Click en 🗑️ para eliminar
              </Typography>
            </Box>
          </Tooltip>

          {(totalUnidades > 0 || totalKilos > 0) && (
            <Box sx={{ display: "flex", gap: 2 }}>
              <Typography variant="caption" sx={{
                color: "text.secondary"
              }}>
                Unidades: <strong>{totalUnidades}</strong>
              </Typography>
              <Typography variant="caption" sx={{
                color: "text.secondary"
              }}>
                Kilos: <strong>{totalKilos.toFixed(2)} kg</strong>
              </Typography>
            </Box>
          )}
        </Box>
      </Box>
    );
  },
);
TablaEmpaque.displayName = "TablaEmpaque";

// COMPONENTE PRINCIPAL TabsGuia (ACTUALIZADO)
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
    // ✅ NUEVA PROP: tipos de empaque con IDs
    tiposEmpaque = [],
  }) => {
    const [notificacion, setNotificacion] = useState({
      open: false,
      mensaje: "",
      tipo: "success",
    });

    const mostrarNotificacion = useCallback((mensaje, tipo = "success") => {
      setNotificacion({ open: true, mensaje, tipo });
    }, []);

    const cerrarNotificacion = useCallback(() => {
      setNotificacion((prev) => ({ ...prev, open: false }));
    }, []);

    const handleTabChange = useCallback(
      (e, v) => setTabActivo(v),
      [setTabActivo],
    );

    const handleEliminarFilaFactura = useCallback(
      (index) => {
        onEliminarFila(index);
        mostrarNotificacion("Fila de factura eliminada", "success");
      },
      [onEliminarFila, mostrarNotificacion],
    );

    const handleAgregarFilaFactura = useCallback(() => {
      onAgregarFila();
      mostrarNotificacion("Nueva fila de factura agregada", "success");
    }, [onAgregarFila, mostrarNotificacion]);

    // ✅ Filtrar facturas disponibles excluyendo las ya agregadas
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

        {tabActivo === "facturas" && (
          <Box>
            {/* ✅ SECCIÓN DE FACTURAS DISPONIBLES */}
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
                    sx={{
                      fontWeight: 500,
                      fontSize: "0.65rem",
                      color: "#00796b",
                    }}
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
              <Typography
                variant="subtitle2"
                sx={{ fontWeight: 600, fontSize: "0.85rem" }}
              >
                FACTURAS SELECCIONADAS (
                {facturas.filter((f) => f.FACTURA.trim()).length})
              </Typography>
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
                          i === facturas.length - 1 ? "#F0FDF4" : "#FFFFFF",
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
                          // ✅ Pasar todas las facturas para validar duplicados
                          facturasEnTabla={facturas}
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
                        {i > 0 && (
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
                        )}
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
              💡 Click en el campo factura para ver disponibles • Enter busca
              automáticamente • Click en 🗑️ para eliminar
            </Typography>
          </Box>
        )}

        {tabActivo === "empaque" && (
          <TablaEmpaque
            empaques={empaques}
            onEmpaquesChange={onEmpaquesChange}
            onAgregarFilaEmpaque={onAgregarFilaEmpaque}
            onEliminarFilaEmpaque={onEliminarFilaEmpaque}
            onMostrarNotificacion={mostrarNotificacion}
            tiposEmpaque={tiposEmpaque} // ✅ Pasar tipos de empaque al componente
          />
        )}
      </Paper>
    );
  },
);
TabsGuia.displayName = "TabsGuia";

export default TabsGuia;
