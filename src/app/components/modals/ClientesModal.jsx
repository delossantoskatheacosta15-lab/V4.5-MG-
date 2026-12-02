"use client";

import Box from "@mui/material/Box";
import { Conexion } from "@/conexion";
import Grid from "@mui/material/Grid";
import { IconButton, InputAdornment, Modal, TextField } from "@mui/material";
import { DataGrid, GridCloseIcon } from "@mui/x-data-grid";
import { useAuth } from "@/context/authContext";
import { useCallback, useEffect, useState, useRef } from "react";
import Swal from "sweetalert2";
import { modeloSeleccion, idsSeleccion } from "@/app/utils/seleccionGrid";

const modalStyle = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  maxHeight: "90vh",
  maxWidth: "80vw",
  overflowY: "auto",
  overflowX: "hidden",
  padding: "16px",
  bgcolor: "#fff",
  border: "2px solid #000",
  boxShadow: 24,
};

// Columnas
const columns = [
  {
    field: "CLIENTE",
    headerName: "NIT",
    width: 130,
    headerClassName: "super-app-theme--header",
  },
  {
    field: "NOMBREALIAS",
    headerName: "NOMBRE",
    width: 600,
    headerClassName: "super-app-theme--header",
  },
  {
    field: "DIRECCION",
    headerName: "DIRECCION",
    width: 300,
    headerClassName: "super-app-theme--header",
  },
  {
    field: "TELEFONO1",
    headerName: "TELEFONO",
    width: 190,
    headerClassName: "super-app-theme--header",
  },
  {
    field: "NOMVENDEDOR",
    headerName: "VENDEDOR",
    width: 200,
    headerClassName: "super-app-theme--header",
  },
  {
    field: "SALDO",
    headerName: "CARTERA",
    type: "number",
    width: 140,
    headerClassName: "super-app-theme--header",
    valueFormatter: (value) => {
      const precioRedondeado = Number(value).toFixed(0);
      return `${parseFloat(precioRedondeado).toLocaleString("es-CO", { useGrouping: "always" })}`;
    },
    align: "right",
  },
];

const ClientesModal = ({ open, onClose, setOpen, seleccionarCliente }) => {
  const { setCliente } = useAuth();
  const [busqueda, setBusqueda] = useState("");
  const [selectedRows, setSelectedRows] = useState([]);
  const [tablaClientes, setTablaClientes] = useState([]);
  const [clientesFiltrados, setClientesFiltrados] = useState([]);
  const inputRef = useRef(null);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState(false);

  const conseguirClientes = useCallback(async (signal) => {
    try {
      const response = await fetch(`${Conexion.url}/clientes/listar/`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        signal,
      });

      if (!response.ok) {
        throw new Error("Network response was not ok");
      }
      const data = await response.json();
      setErrorCarga(false); // sin error
      return data;
    } catch (error) {
      if (error.name === "AbortError") return [];
      console.error("❌ Error al cargar datos:", error);
      setErrorCarga(true); // marcar error
      if (open) {
        Swal.fire({
          title: "❌ Error al cargar los datos iniciales",
          text: "Por favor, revise su conexión e intente nuevamente.",
          icon: "error",
          confirmButtonColor: "#808080",
          focusConfirm: true,
          customClass: {
            container: "swal-top",
          },
        });
      }
      return [];
    }
  }, [open]);

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.focus();

          // Si hay texto, seleccionarlo
          if (inputRef.current.value) {
            inputRef.current.setSelectionRange(
              0,
              inputRef.current.value.length,
            );
          }
        }
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const controller = new AbortController();
    let activo = true;
    setCargando(true);

    const fetchClientes = async () => {
      const datos = await conseguirClientes(controller.signal);
      if (!activo) return;

      const clientes = Array.isArray(datos) ? datos : [];
      setClientesFiltrados(clientes);
      setTablaClientes(clientes);
      setCargando(false);
    };

    fetchClientes();

    return () => {
      activo = false;
      controller.abort();
    };
  }, [open, conseguirClientes]);

  const handleChange = (e) => {
    e.preventDefault();
    setBusqueda(e.target.value);
    filtrar(e.target.value);
  };

  useEffect(() => {
    if (open && !cargando && inputRef.current) {
      inputRef.current.focus();
    }
  }, [open, cargando]);

  // LIMPIAR CAMPO BUSQUEDA Y RETOMAR EL FOCO
  const limpiarBusqueda = () => {
    setBusqueda("");
    setClientesFiltrados(tablaClientes); // restaurar lista completa
    setTimeout(() => {
      inputRef.current?.focus();
    }, 0);
  };

  const filtrar = (terminoBusqueda) => {
    const resultadosBusqueda = tablaClientes.filter((elemento) => {
      const texto = quitarTildes(
        `${elemento.CLIENTE || ""} ${elemento.NOMVENDEDOR || ""} ${
          elemento.NOMBREALIAS || ""
        }`.toLowerCase(),
      );
      const palabras = quitarTildes(terminoBusqueda.toLowerCase())
        .split(" ")
        .filter(Boolean);
      return palabras.every((palabra) => texto.includes(palabra));
    });

    setClientesFiltrados(resultadosBusqueda);
  };

  const quitarTildes = (texto) =>
    texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  const handleSelectionChange = useCallback(
    (selectionModel) => {
      setSelectedRows(selectionModel);
      if (selectionModel.length > 0) {
        const clienteSeleccionado = tablaClientes.find(
          (elemento) => elemento.CLIENTE === selectionModel[0],
        );

        if (clienteSeleccionado) {
          const clienteCompleto = {
            CLIENTE: clienteSeleccionado.CLIENTE,
            NOMBRE_CLIENTE: clienteSeleccionado.NOMBREALIAS,
            DIRECCION: clienteSeleccionado.DIRECCION || "",
            VENDEDOR: clienteSeleccionado.VENDEDOR || "",
            CONDICION_PAGO: clienteSeleccionado.CONDICION_PAGO || 0,
            CIUDAD_NOMBRE: clienteSeleccionado.CIUDAD || "",
            DEPTO_NOMBRE: clienteSeleccionado.DEPARTAMENTO || "",
            CIUDAD_CODIGO: clienteSeleccionado.CODCIU || "",
            DEPTO_CODIGO: clienteSeleccionado.CODDEPT || "",
            NOMBREALIAS: clienteSeleccionado.NOMBREALIAS,
            NOMBRE: clienteSeleccionado.NOMBREALIAS,
            NOMBRE_RAZON: clienteSeleccionado.NOMBREALIAS,
            DIVISION_GEOGRAFICA1: clienteSeleccionado.CODDEPT || "",
            DIVISION_GEOGRAFICA2: clienteSeleccionado.CODCIU || "",
            CIUDAD: clienteSeleccionado.CIUDAD || "",
            DEPT: clienteSeleccionado.DEPARTAMENTO || "",
            RUBRO: clienteSeleccionado.RUBRO || "",
            TELEFONO1: clienteSeleccionado.TELEFONO1 || "",
            E_MAIL: clienteSeleccionado.E_MAIL || "",
            DEPARTAMENTO: clienteSeleccionado.DEPARTAMENTO || "",
            NOMVENDEDOR: clienteSeleccionado.NOMVENDEDOR || "",
          };

          localStorage.setItem(
            "clienteTemp",
            JSON.stringify([clienteCompleto]),
          );

          if (seleccionarCliente) {
            seleccionarCliente(clienteCompleto);
          }

          setOpen(false);
        }
      }
    },
    [tablaClientes, seleccionarCliente, setOpen],
  );
  return (
    <Modal
      sx={{ zIndex: 1000 }}
      open={open}
      onClose={onClose}
      aria-labelledby="client-modal-title"
      aria-describedby="client-modal-description"
    >
      <Box sx={modalStyle}>
        <Grid
          container
          direction="column"
          sx={{ minHeight: "100%", backgroundColor: "#ffffff", padding: 2 }}
        >
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              justifyContent: { xs: "center", md: "space-between" },
              alignItems: { xs: "flex-start", sm: "center" },
              mb: 2,
            }}
          >
            <Grid size={6}>
              <h2>
                <strong>CLIENTES</strong>
              </h2>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                variant="outlined"
                label="Buscador..."
                value={busqueda}
                onChange={handleChange}
                sx={{
                  width: "100%",
                  "& .MuiInputBase-input": {
                    padding: 2,
                  },
                }}
                inputRef={inputRef}
                autoFocus
                disabled={cargando}
                slotProps={{
                  input: {
                    endAdornment: busqueda && !cargando && (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={limpiarBusqueda}
                          edge="end"
                          aria-label="Limpiar búsqueda"
                        >
                          <GridCloseIcon />
                        </IconButton>
                      </InputAdornment>
                    ),
                  }
                }}
              />
            </Grid>
          </Box>

          <Grid size={12} sx={{ flexGrow: 1, marginBottom: 2 }}>
            <Box
              sx={{
                height: 650,
                width: "100%",
                "& .super-app-theme--header": {
                  backgroundColor: "#80f5e7",
                  color: "#000000",
                },
              }}
            >
              <DataGrid
                rows={clientesFiltrados}
                columns={columns}
                loading={cargando}
                pageSizeOptions={[10, 20, 30]}
                onRowSelectionModelChange={(modelo, detalles) => handleSelectionChange(idsSeleccion(modelo, detalles))}
                rowSelectionModel={modeloSeleccion(selectedRows)}
                getRowId={(row) => row.CLIENTE}
                sx={{ backgroundColor: "#ffffff" }}
                initialState={{
                  pagination: {
                    paginationModel: { page: 0, pageSize: 10 },
                  },
                }}
                slots={{
                  noRowsOverlay: errorCarga
                    ? () => (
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
                          Error de conexión. No se cargaron los datos
                        </Box>
                      )
                    : undefined,
                }}
              />
            </Box>
          </Grid>
        </Grid>
      </Box>
    </Modal>
  );
};

export default ClientesModal;
