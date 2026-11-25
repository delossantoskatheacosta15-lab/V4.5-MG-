//Este es el detalles cliente, para utilizarlo en crear pedido,
//aqui va la informacion que no es tan relevante pero sigue siendo
//importante para la visualizacion al crearle un pedido al cliente.
//ATT: Juan Diego

import { Paper, Typography, Box } from "@mui/material";
import LocalPhone from "@mui/icons-material/LocalPhone";
import EmailIcon from "@mui/icons-material/Email";
import ApartamentIcon from "@mui/icons-material/Apartment";
import FlagIcon from "@mui/icons-material/Flag";
import AccessibilityNewIcon from "@mui/icons-material/AccessibilityNew";

const DetallesAdicionalesCliente = ({ cliente }) => {
  if (!cliente || !cliente.CLIENTE) {
    return (
      <Paper elevation={3} sx={{ padding: 3, boxShadow: 4 }}>
        <Typography variant="h6" gutterBottom sx={{ fontWeight: "bold" }}>
          DETALLES ADICIONALES DEL CLIENTE
        </Typography>
        <Typography variant="body2" color="textSecondary">
          Seleccione un cliente para ver los detalles adicionales
        </Typography>
      </Paper>
    );
  }

  return (
    <Paper elevation={3} sx={{ padding: 3, boxShadow: 4 }}>
      <Typography variant="h6" gutterBottom sx={{ fontWeight: "bold" }}>
        DETALLES ADICIONALES DEL CLIENTE
      </Typography>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        {/* Telefono */}
        <Box>
          <Typography variant="body2" color="textSecondary">
            <LocalPhone
              sx={{ mr: 1, fontSize: "1.2rem", color: "primary.main" }}
            />
            TELEFONO
          </Typography>
          <Typography variant="body1">
            {cliente?.TELEFONO1 || "No especificada"}
          </Typography>
        </Box>

        {/* Correo */}
        <Box>
          <Typography variant="body2" color="textSecondary">
            <EmailIcon
              sx={{ mr: 1, fontSize: "1.2rem", color: "primary.main" }}
            />
            CORREO
          </Typography>
          <Typography variant="body1">
            {cliente?.E_MAIL || "No especificada"}
          </Typography>
        </Box>

        {/* Ciudad */}
        <Box>
          <Typography variant="body2" color="textSecondary">
            <ApartamentIcon
              sx={{ mr: 1, fontSize: "1.2rem", color: "primary.main" }}
            />
            CIUDAD
          </Typography>
          <Typography variant="body1">
            {cliente?.CIUDAD || "No especificada"}
          </Typography>
        </Box>

        {/* Departamento */}
        <Box>
          <Typography variant="body2" color="textSecondary">
            <FlagIcon
              sx={{ mr: 1, fontSize: "1.2rem", color: "primary.main" }}
            />
            DEPARTAMENTO
          </Typography>
          <Typography variant="body1">
            {cliente?.DEPARTAMENTO || "No especificado"}
          </Typography>
        </Box>

        {/* Vendedor */}
        <Box>
          <Typography variant="body2" color="textSecondary">
            <AccessibilityNewIcon
              sx={{ mr: 1, fontSize: "1.2rem", color: "primary.main" }}
            />
            VENDEDOR
          </Typography>
          <Typography variant="body1">
            {cliente.VENDEDOR + " - " + cliente.NOMVENDEDOR || "No asignado"}
          </Typography>
        </Box>

        {/*Esta creo que no es necesaria, el aprendiz anterior lo nombraba, pero no trae nada, no se para que sirve,
        no se si en un futuro sera utlizado o si ya esta, entonces no lo elimino*/}

        {/* Condición de Pago
        <Box>
          <Typography variant="body2" color="textSecondary">
            CONDICIÓN DE PAGO
          </Typography>
          <Typography variant="body1">
            {cliente?.CONDICION_PAGO || "No especificada"}
          </Typography>
        </Box> */}
      </Box>
    </Paper>
  );
};

export default DetallesAdicionalesCliente;
