"use client";

import React from "react";
import { Box, Typography } from "@mui/material";
import { Calendar, Clock, User } from "lucide-react";

const PieGuia = React.memo(({ datosGuia }) => {
  //IGNORAR completamente cualquier dato automático del hook
  // Solo usar los datos que vienen explícitamente de datosGuia
  const digitadoPor = datosGuia?.digitadoPor || "--";
  const fecha = datosGuia?.fecha || "--";
  const hora = datosGuia?.hora || "--";

  return (
    <Box
      sx={{
        mt: 2,
        pt: 2,
        borderTop: "1px solid #E5E7EB",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 2,
      }}
    >
      {/* Información de quien digitó */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <User style={{ width: 16, height: 16, color: "#6B7280" }} />
        <Typography
          variant="body2"
          sx={{
            color: "text.secondary"
          }}
        >
          <strong>Digitado por:</strong> {digitadoPor}
        </Typography>
      </Box>
    </Box>
  );
});
PieGuia.displayName = "PieGuiaConsulta";

export default PieGuia;
