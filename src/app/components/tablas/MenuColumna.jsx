"use client";

// Encabezado de columna con menú ⋮ (ordenar y filtrar), al estilo de las
// tablas grandes (Data Grid) de la app, para usar en tablas sencillas de MUI.
//
// tipo "texto": filtro "contiene…"; tipo "fecha": filtro desde / hasta
// (filtro = { desde: "aaaa-mm-dd", hasta: "aaaa-mm-dd" }).

import { useRef, useState } from "react";
import {
  Box,
  Button,
  Divider,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  TableSortLabel,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import FilterAltIcon from "@mui/icons-material/FilterAlt";
import FilterAltOffIcon from "@mui/icons-material/FilterAltOff";

export const filtroActivo = (tipo, filtro) =>
  tipo === "fecha"
    ? Boolean(filtro?.desde || filtro?.hasta)
    : Boolean(String(filtro ?? "").trim());

// Flecha de orden siempre visible (MUI la esconde hasta pasar el mouse),
// para que el usuario sepa que la columna se puede ordenar.
export const estiloFlechaVisible = {
  "& .MuiTableSortLabel-icon": { fontSize: 16, opacity: 0.35 },
  "&.Mui-active .MuiTableSortLabel-icon": { opacity: 1 },
  "&:hover .MuiTableSortLabel-icon": { opacity: 0.7 },
};

export default function MenuColumna({
  titulo,
  tipo = "texto",
  orden = null, // "asc" | "desc" | null
  onOrdenar,
  filtro,
  onFiltrar,
  align = "left",
}) {
  const [anchor, setAnchor] = useState(null);
  const campoFiltroRef = useRef(null);
  const abierto = Boolean(anchor);
  const conFiltro = filtroActivo(tipo, filtro);

  const textoAsc = tipo === "fecha" ? "Más viejos primero" : "Ordenar de A a Z";
  const textoDesc = tipo === "fecha" ? "Más nuevos primero" : "Ordenar de Z a A";

  return (
    <Box
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: 0.25,
        justifyContent: align === "right" ? "flex-end" : "flex-start",
        width: "100%",
      }}
    >
      {/* Título + flecha: clic en cualquiera de los dos invierte el orden */}
      <TableSortLabel
        active={Boolean(orden)}
        direction={orden || "asc"}
        onClick={() => onOrdenar?.(orden === "asc" ? "desc" : "asc")}
        title={orden === "asc" ? textoDesc : textoAsc}
        sx={estiloFlechaVisible}
      >
        {titulo}
      </TableSortLabel>
      {conFiltro && (
        <Tooltip title="Filtro activo">
          <FilterAltIcon sx={{ fontSize: 15, color: "#00796b" }} />
        </Tooltip>
      )}
      <IconButton
        size="small"
        className="menu-columna-boton"
        aria-label={`Menú de la columna ${titulo}`}
        title={`Ordenar y filtrar ${titulo}`}
        onClick={(e) => setAnchor(e.currentTarget)}
        // Siempre visible para que se note que hay menú
        sx={{ p: 0.25, color: abierto || conFiltro ? "#00796b" : "rgba(0,0,0,0.6)" }}
      >
        <MoreVertIcon sx={{ fontSize: 16 }} />
      </IconButton>

      <Menu
        anchorEl={anchor}
        open={abierto}
        onClose={() => setAnchor(null)}
        // Al abrir, el cursor queda en la casilla del filtro para escribir
        disableAutoFocusItem
        slotProps={{
          paper: { sx: { minWidth: 240 } },
          transition: { onEntered: () => campoFiltroRef.current?.focus() },
        }}
      >
        <MenuItem
          selected={orden === "asc"}
          onClick={() => {
            onOrdenar?.("asc");
            setAnchor(null);
          }}
        >
          <ListItemIcon>
            <ArrowUpwardIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>{textoAsc}</ListItemText>
        </MenuItem>
        <MenuItem
          selected={orden === "desc"}
          onClick={() => {
            onOrdenar?.("desc");
            setAnchor(null);
          }}
        >
          <ListItemIcon>
            <ArrowDownwardIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>{textoDesc}</ListItemText>
        </MenuItem>
        <Divider />
        {/* El filtro va en una caja (no MenuItem) para poder escribir */}
        <Box
          sx={{ px: 2, py: 1, display: "flex", flexDirection: "column", gap: 1 }}
          onKeyDown={(e) => {
            // Que el menú no robe las teclas al escribir
            if (e.key !== "Escape") e.stopPropagation();
            if (e.key === "Enter") setAnchor(null);
          }}
        >
          <Typography variant="caption" sx={{ fontWeight: "bold", display: "flex", alignItems: "center", gap: 0.5 }}>
            <FilterAltIcon sx={{ fontSize: 15 }} /> Filtrar {titulo}
          </Typography>
          {tipo === "fecha" ? (
            <>
              <TextField
                size="small"
                type="date"
                label="Desde"
                inputRef={campoFiltroRef}
                value={filtro?.desde || ""}
                onChange={(e) => onFiltrar?.({ ...(filtro || {}), desde: e.target.value })}
                slotProps={{ inputLabel: { shrink: true } }}
              />
              <TextField
                size="small"
                type="date"
                label="Hasta"
                value={filtro?.hasta || ""}
                onChange={(e) => onFiltrar?.({ ...(filtro || {}), hasta: e.target.value })}
                slotProps={{ inputLabel: { shrink: true } }}
              />
            </>
          ) : (
            <TextField
              size="small"
              inputRef={campoFiltroRef}
              placeholder="Contiene…"
              value={filtro || ""}
              onChange={(e) => onFiltrar?.(e.target.value)}
            />
          )}
          <Button
            size="small"
            startIcon={<FilterAltOffIcon fontSize="small" />}
            disabled={!conFiltro}
            onClick={() => {
              onFiltrar?.(tipo === "fecha" ? { desde: "", hasta: "" } : "");
              setAnchor(null);
            }}
            sx={{ alignSelf: "flex-start", color: "#00796b" }}
          >
            Quitar filtro
          </Button>
        </Box>
      </Menu>
    </Box>
  );
}
