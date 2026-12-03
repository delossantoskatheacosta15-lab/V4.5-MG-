import React, { useState, useEffect, useRef } from "react";
import {
  Box,
  TextField,
  Paper,
  Typography,
  CircularProgress,
  IconButton,
  InputAdornment,
} from "@mui/material";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import { Conexion } from "@/conexion";

const SelectorDireccionEmbarque = ({
  clienteId,
  editandoEncabezado,
  valorActual,
  descripcionActual,
  onDireccionSeleccionada,
  onCambioManual,
}) => {
  const [direcciones, setDirecciones] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);
  const [mostrarSelector, setMostrarSelector] = useState(false);
  const [textoBusqueda, setTextoBusqueda] = useState("");
  const containerRef = useRef(null);

  // Cargar direcciones cuando se activa el selector
  const cargarDirecciones = async () => {
    if (!clienteId || !editandoEncabezado) return;

    setCargando(true);
    setError(null);

    try {
      const response = await fetch(
        `${Conexion.url}/clientes/direcciones_embarque/${clienteId}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
        },
      );

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();

      // Solo filtramos por código válido (que no sea null o vacío)
      const direccionesValidas = data.filter(
        (dir) => dir.DIRECCION && dir.DIRECCION.trim() !== "",
      );

      setDirecciones(direccionesValidas);
    } catch (error) {
      console.error("Error cargando direcciones:", error);
      setError(error.message);
    } finally {
      setCargando(false);
    }
  };

  // Si cambia el cliente, las direcciones cargadas ya no sirven
  useEffect(() => {
    setDirecciones([]);
    setTextoBusqueda("");
    setMostrarSelector(false);
    setError(null);
  }, [clienteId]);

  // Manejar clic en el campo de texto
  const handleClickCampo = () => {
    if (!editandoEncabezado) {
      return;
    }

    if (!clienteId) {
      setError("Primero debes seleccionar un cliente");
      return;
    }

    setMostrarSelector(!mostrarSelector);
    if (!mostrarSelector && direcciones.length === 0) {
      cargarDirecciones();
    }
  };

  // Manejar selección de dirección
  const handleSeleccionarDireccion = (direccion) => {
    if (onDireccionSeleccionada) {
      onDireccionSeleccionada({
        DIREC_EMBARQUE: direccion.DIRECCION,
        DESC_DIREC_EMBARQUE: direccion.DESCRIPCION || "",
        DIRECCION_FACTURA: direccion.DESCRIPCION || "",
        DIRECCION_COMPLETA: direccion,
      });
    }
    setMostrarSelector(false);
    setTextoBusqueda("");
  };

  // Manejar cambio manual del texto
  const handleCambioManual = (e) => {
    setTextoBusqueda(e.target.value);
    if (onCambioManual) {
      onCambioManual(e.target.value);
    }
  };

  // Cerrar selector al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setMostrarSelector(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Filtrar direcciones según búsqueda
  const direccionesFiltradas = direcciones.filter(
    (dir) =>
      dir.DIRECCION.toLowerCase().includes(textoBusqueda.toLowerCase()) ||
      (dir.DESCRIPCION &&
        dir.DESCRIPCION.toLowerCase().includes(textoBusqueda.toLowerCase())),
  );

  // Determinar el texto a mostrar
  const textoMostrar = descripcionActual || valorActual || "";

  return (
    <Box ref={containerRef} sx={{ position: "relative", width: "100%" }}>
      <TextField
        size="small"
        fullWidth
        value={
          editandoEncabezado ? textoBusqueda || textoMostrar : textoMostrar
        }
        onChange={handleCambioManual}
        onClick={handleClickCampo}
        placeholder={
          editandoEncabezado
            ? "Haz clic para ver direcciones disponibles"
            : "No especificada"
        }
        disabled={!editandoEncabezado}
        sx={{
          "& .MuiInputBase-input": {
            cursor: editandoEncabezado ? "pointer" : "default",
          },
        }}
        slotProps={{
          input: {
            readOnly: !editandoEncabezado,
            endAdornment: (
              <InputAdornment position="end">
                {cargando ? (
                  <CircularProgress size={20} />
                ) : (
                  <IconButton
                    edge="end"
                    size="small"
                    onClick={handleClickCampo}
                    disabled={!editandoEncabezado || !clienteId}
                  >
                    <ArrowDropDownIcon
                      sx={{
                        color: editandoEncabezado ? "action.active" : "disabled",
                        transform: mostrarSelector ? "rotate(180deg)" : "none",
                        transition: "transform 0.2s",
                      }}
                      fontSize="small"
                    />
                  </IconButton>
                )}
              </InputAdornment>
            ),
          }
        }}
      />
      {mostrarSelector && editandoEncabezado && (
        <Paper
          elevation={4}
          sx={{
            position: "absolute",
            zIndex: 1000,
            mt: 1,
            maxHeight: 300,
            overflow: "auto",
            width: "100%",
            minWidth: "300px",
          }}
        >
          {error ? (
            <Box sx={{ p: 2, textAlign: "center" }}>
              <Typography color="error" variant="body2">
                {error}
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: "text.secondary",
                  mt: 1
                }}>
                Intenta nuevamente haciendo clic en el campo
              </Typography>
            </Box>
          ) : cargando ? (
            <Box sx={{ display: "flex", justifyContent: "center", p: 3 }}>
              <CircularProgress size={30} />
            </Box>
          ) : direcciones.length === 0 ? (
            <Box sx={{ p: 3, textAlign: "center" }}>
              <Typography variant="body2" sx={{
                color: "text.secondary"
              }}>
                No hay direcciones de embarque disponibles
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: "text.secondary",
                  mt: 1
                }}>
                Para este cliente
              </Typography>
            </Box>
          ) : (
            <>
              {direccionesFiltradas.length === 0 ? (
                <Box sx={{ p: 2, textAlign: "center" }}>
                  <Typography variant="body2" sx={{
                    color: "text.secondary"
                  }}>
                    No hay direcciones que coincidan con &quot;{textoBusqueda}&quot;
                  </Typography>
                </Box>
              ) : (
                direccionesFiltradas.map((direccion, index) => (
                  <Box
                    key={direccion.DETALLE_DIRECCION || index}
                    onClick={() => handleSeleccionarDireccion(direccion)}
                    sx={{
                      p: 0.1,
                      cursor: "pointer",
                      borderBottom:
                        index < direccionesFiltradas.length - 1
                          ? "1px solid #e0e0e0"
                          : "none",
                      backgroundColor:
                        valorActual === direccion.DIRECCION
                          ? "#e3f2fd"
                          : "transparent",
                      "&:hover": {
                        backgroundColor: "#f5f5f5",
                      },
                    }}
                  >
                    <Typography
                      variant="body2"
                      sx={{
                        color: "text.secondary",
                        fontWeight: "bold"
                      }}>
                      {direccion.DESCRIPCION || "Sin descripcion"}
                    </Typography>
                  </Box>
                ))
              )}
            </>
          )}
        </Paper>
      )}
    </Box>
  );
};

export default SelectorDireccionEmbarque;
