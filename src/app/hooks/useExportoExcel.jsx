"use client";

import * as XLSX from "xlsx";
import { useState } from "react";
import { Button } from "@mui/material";
import Swal from "sweetalert2";

const BotonExcel = ({ datos, disabled = false, nombreArchivo = "datos.xlsx" }) => {
  const [loading, setLoading] = useState(false);

  const handleDownload = () => {
    if (!Array.isArray(datos) || datos.length === 0) {
      Swal.fire({
        icon: "info",
        title: "No hay datos para exportar",
        text: "Realiza una búsqueda o carga los datos antes de generar el Excel.",
        confirmButtonText: "Entendido",
      });
      return;
    }

    setLoading(true);

    try {
      const libro = XLSX.utils.book_new();
      const hoja = XLSX.utils.json_to_sheet(datos);
      XLSX.utils.book_append_sheet(libro, hoja, "Datos");
      XLSX.writeFile(libro, nombreArchivo);
    } catch (error) {
      console.error("Error al generar el archivo Excel", error);
      Swal.fire({
        icon: "error",
        title: "No se pudo generar el Excel",
        text: "Intenta nuevamente. Si el problema continúa, avisa al administrador de la app.",
        confirmButtonText: "Cerrar",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      title="Exportar tabla en excel"
      aria-label="Exportar tabla en excel"
      variant="outlined"
      color="success"
      onClick={handleDownload}
      disabled={loading || disabled}
      sx={{
        width: "auto",
        whiteSpace: "normal",
        wordBreak: { xs: "break-word", sm: "normal" },
      }}
    >
      {loading ? "Generando..." : "Excel"}
    </Button>
  );
};

export default BotonExcel;
