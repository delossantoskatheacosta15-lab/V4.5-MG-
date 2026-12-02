"use client";

import React from "react";
import { Box, Typography } from "@mui/material";
import { Calendar, Clock } from "lucide-react";

const PieGuia = React.memo(({ datosGuia }) => (
  <Box
    sx={{
      mt: 2,
      pt: 2,
      borderTop: "1px solid #E5E7EB",
      display: "flex",
      justifyContent: "space-between",
      flexWrap: "wrap",
      gap: 2,
    }}
  >
    <Typography variant="body2" sx={{
      color: "text.secondary"
    }}>
      <strong>Digitado por:</strong> {datosGuia.digitadoPor}
    </Typography>
  </Box>
));
PieGuia.displayName = "PieGuia";

export default PieGuia;
