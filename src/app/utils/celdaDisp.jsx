// Celda de la columna DISP (existencia disponible) de las tablas del pedido.
// Si hay disponible (> 0) se resalta en rojo para que se vea de una vez.
import { Box } from "@mui/material";

export function celdaDisp({ value }) {
  if (value == null || value === "") return "";
  const numero = Number(value);
  const texto = Number.isFinite(numero)
    ? numero.toLocaleString("es-CO", { useGrouping: "always", maximumFractionDigits: 2 })
    : String(value);
  if (!(numero > 0)) return texto;
  return (
    <Box
      component="span"
      title="Hay existencia disponible"
      sx={{
        display: "inline-block",
        px: 1,
        py: 0.25,
        borderRadius: "10px",
        bgcolor: "#ffebee",
        color: "#d32f2f",
        fontWeight: 700,
        lineHeight: 1.4,
      }}
    >
      {texto}
    </Box>
  );
}
