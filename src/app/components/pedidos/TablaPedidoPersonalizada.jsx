import React, { useState, useCallback, memo } from "react";
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Tooltip,
  TextField,
  Typography,
  CircularProgress,
} from "@mui/material";
import { Delete as DeleteIcon } from "@mui/icons-material";

// Componente de celda editable (inspirado en CeldaEmpaqueEditable)
const CeldaEditable = memo(
  ({ value, onChange, editable = true, type = "number" }) => {
    const [valorTemporal, setValorTemporal] = useState(value ?? "");
    const [editando, setEditando] = useState(false);

    const handleBlur = () => {
      setEditando(false);
      const num = parseFloat(valorTemporal);
      if (!isNaN(num) && num !== value) {
        onChange(num);
      } else if (valorTemporal !== value) {
        onChange(valorTemporal); // para campos de texto, si los hubiera
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === "Enter") {
        handleBlur();
      }
      if (e.key === "Escape") {
        setValorTemporal(value);
        setEditando(false);
      }
    };

    if (!editable) {
      return (
        <Typography
          variant="body2"
          sx={{ fontSize: "0.8rem", p: "4px 2px" }}
        >
          {value?.toLocaleString?.() ?? value}
        </Typography>
      );
    }

    return (
      <TextField
        value={valorTemporal}
        onChange={(e) => setValorTemporal(e.target.value)}
        onBlur={handleBlur}
        onFocus={() => setEditando(true)}
        onKeyDown={handleKeyDown}
        type={type}
        size="small"
        variant="standard"
        sx={{
          width: "100%",
          "& .MuiInputBase-input": {
            padding: "2px 1px",
            fontSize: "0.8rem",
            height: "24px",
          },
        }}
        slotProps={{
          input: {
            disableUnderline: !editando,
            sx: {
              fontSize: "0.8rem",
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
CeldaEditable.displayName = "CeldaEditable";

// Componente principal de la tabla
const TablaPedidoPersonalizada = ({
  productos = [],
  editando = false,
  onEliminarLinea,
  onActualizarCelda, // (index, campo, valor) => void
  loading = false,
}) => {
  const handleCellChange = useCallback(
    (index, campo, valor) => {
      onActualizarCelda(index, campo, valor);
    },
    [onActualizarCelda]
  );

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
        <CircularProgress size={40} />
      </Box>
    );
  }

  if (productos.length === 0) {
    return (
      <Box sx={{ p: 4, textAlign: "center", color: "#666" }}>
        <Typography variant="body1">
          No hay productos para este pedido
        </Typography>
      </Box>
    );
  }

  return (
    <TableContainer
      component={Paper}
      sx={{ border: "1px solid #e5e7eb", borderRadius: 1, boxShadow: 2 }}
    >
      <Table
        size="small"
        stickyHeader
      >
        <TableHead sx={{ backgroundColor: "#f8fafc" }}>
          <TableRow>
            <TableCell
              sx={{ fontWeight: 600, fontSize: "0.75rem", width: "8%" }}
            >
              CÓDIGO
            </TableCell>
            <TableCell
              sx={{ fontWeight: 600, fontSize: "0.75rem", width: "28%" }}
            >
              REFERENCIA
            </TableCell>
            <TableCell
              sx={{ fontWeight: 600, fontSize: "0.75rem", width: "5%" }}
            >
              EMP
            </TableCell>
            <TableCell
              sx={{ fontWeight: 600, fontSize: "0.75rem", width: "7%" }}
            >
              CANT PED
            </TableCell>
            <TableCell
              sx={{ fontWeight: 600, fontSize: "0.75rem", width: "6%" }}
            >
              A FACT
            </TableCell>
            <TableCell
              sx={{ fontWeight: 600, fontSize: "0.75rem", width: "7%" }}
            >
              CANT DESP
            </TableCell>
            <TableCell
              sx={{ fontWeight: 600, fontSize: "0.75rem", width: "8%" }}
            >
              PRECIO
            </TableCell>
            <TableCell
              sx={{ fontWeight: 600, fontSize: "0.75rem", width: "8%" }}
            >
              P. ACTUAL
            </TableCell>
            <TableCell
              sx={{ fontWeight: 600, fontSize: "0.75rem", width: "5%" }}
            >
              DIF
            </TableCell>
            <TableCell
              sx={{ fontWeight: 600, fontSize: "0.75rem", width: "6%" }}
            >
              DESC
            </TableCell>
            <TableCell
              sx={{ fontWeight: 600, fontSize: "0.75rem", width: "4%" }}
            >
              IVA
            </TableCell>
            <TableCell
              sx={{ fontWeight: 600, fontSize: "0.75rem", width: "6%" }}
            >
              DISP
            </TableCell>
            <TableCell
              sx={{
                fontWeight: 600,
                fontSize: "0.75rem",
                width: "5%",
                textAlign: "center",
              }}
            >
              ACCIÓN
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {productos.map((prod, index) => (
            <TableRow
              key={prod.ARTICULO + index}
              sx={{
                backgroundColor:
                  index === productos.length - 1 ? "#f0fdf4" : "white",
                "&:hover": { backgroundColor: "#f8fafc" },
              }}
            >
              <TableCell sx={{ fontSize: "0.8rem" }}>{prod.ARTICULO}</TableCell>
              <TableCell sx={{ fontSize: "0.8rem" }}>
                {prod.DESCRIPCION}
              </TableCell>
              <TableCell sx={{ fontSize: "0.8rem" }}>{prod.Em}</TableCell>

              {/* Campos editables */}
              <TableCell>
                <CeldaEditable
                  value={prod.CPed}
                  onChange={(val) => handleCellChange(index, "CPed", val)}
                  editable={editando}
                />
              </TableCell>
              <TableCell>
                <CeldaEditable
                  value={prod.AFACT}
                  onChange={(val) => handleCellChange(index, "AFACT", val)}
                  editable={editando}
                />
              </TableCell>
              <TableCell>
                <CeldaEditable
                  value={prod.CDesp}
                  onChange={(val) => handleCellChange(index, "CDesp", val)}
                  editable={editando}
                />
              </TableCell>
              <TableCell>
                <CeldaEditable
                  value={prod.PRECIO}
                  onChange={(val) => handleCellChange(index, "PRECIO", val)}
                  editable={editando}
                />
              </TableCell>
              <TableCell>
                <CeldaEditable
                  value={prod.PActual}
                  onChange={(val) => handleCellChange(index, "PActual", val)}
                  editable={editando}
                />
              </TableCell>

              {/* Campos no editables (solo visualización) */}
              <TableCell sx={{ fontSize: "0.8rem" }}>
                {prod.DIF?.toFixed?.(0) ?? prod.DIF}
              </TableCell>

              <TableCell>
                <CeldaEditable
                  value={prod.PORC_DCTO}
                  onChange={(val) => handleCellChange(index, "PORC_DCTO", val)}
                  editable={editando}
                />
              </TableCell>
              <TableCell sx={{ fontSize: "0.8rem" }}>
                {prod.PORC_IMPUESTO}
              </TableCell>
              <TableCell sx={{ fontSize: "0.8rem" }}>{prod.DISP}</TableCell>

              {/* Acción eliminar */}
              <TableCell sx={{ textAlign: "center" }}>
                {editando && (
                  <Tooltip title="Eliminar artículo">
                    <IconButton
                      size="small"
                      onClick={() => onEliminarLinea(prod)}
                      color="error"
                      sx={{ p: 0.5 }}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default TablaPedidoPersonalizada;
