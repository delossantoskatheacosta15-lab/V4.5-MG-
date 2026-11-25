"use client";

import Link from "next/link";
import { Sora } from "next/font/google";
import UTurnRightIcon from "@mui/icons-material/UTurnRight";
import {
  AppBar,
  Box,
  Button,
  CardActions,
  CardContent,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Paper,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  AccountCircle,
  ShoppingBag,
  Assignment,
  Person,
  ReceiptLong,
  Storefront,
  ListAlt,
  RequestQuote,
} from "@mui/icons-material";
import Image from "next/image";

const sora = Sora({
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800"],
});

const MenuInvitados = () => {
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down("sm")); //POR AHORA NO SE ESTA UTILIZANDO

  const menuItems = [
    {
      title: "BUSCAR PRODUCTOS",
      url: "/accesoInvitados/productos",
      icon: <ShoppingBag />,
    },
    {
      title: "CONSULTAR ASIGNACIONES",
      url: "/accesoInvitados/asignaciones",
      icon: <ListAlt />,
    },
  ];

  return (
    <>
      {/* Top Navigation */}
      <AppBar
        position="static"
        sx={{ bgcolor: "#262626" }}
      >
        <Toolbar
          sx={{ flexWrap: { xs: "wrap", md: "nowrap" }, overflowX: "hidden" }}
        >
          <Box sx={{ width: { xs: 80, sm: 100, md: 120 }, m: "10px auto" }}>
            <Box
              sx={{
                position: "relative",
                width: "100%",
                aspectRatio: "3 / 1", // proporción horizontal para el logo
              }}
            >
              <Image
                src="/logo2.png"
                alt="Logo"
                fill
                style={{ objectFit: "contain" }}
              />
            </Box>
          </Box>
          {/* AUNQUE ESTA TIPOGRAFIA PAREZCA VACIA, ES LA QUE PONE EL LOGO EN LA ESQUINA SUPERIOR-IZQUIERDA. SE PUEDE BUSCAR OTRA FORMA MAS ADECUADA */}
          {/* <Typography
            variant="h6"
            sx={{ flexGrow: 1 }}
          /> */}
          {/* ESTE BOX REEMPLAZA LA TIPOGRAFIA Y ES MAS SEMANTICO */}
          <Box sx={{ flexGrow: 1 }} />

          <Button
            title="Volver al login"
            aria-label="Volver al login"
            component={Link}
            href="/"
            color="inherit"
          >
            <UTurnRightIcon
              fontSize="large"
              sx={{ transform: "rotate(90deg)" }}
            />
          </Button>
        </Toolbar>
      </AppBar>

      {/* Main Content */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          mx: 2,
          my: 4,
          py: 2,
        }}
      >
        <Paper
          sx={{
            width: { xs: "100%", md: "80%", lg: "60%" },
            maxWidth: "1000px",
            mx: "auto",
            p: { xs: 2, md: 4 },
            boxShadow: 4,
          }}
        >
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", md: "row" },
              gap: { xs: 2, md: 8 },
            }}
          >
            {/* Left Column - User Info */}
            <CardContent
              sx={{
                flex: 1,
                textAlign: "center",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <Box sx={{ width: { xs: 200, sm: 300, md: 350 }, mb: 4 }}>
                <Box
                  sx={{
                    position: "relative",
                    width: "100%",
                    aspectRatio: "1/1", // mantiene proporción cuadrada
                  }}
                >
                  <Image
                    src="/logo4.png"
                    alt="Usuario"
                    fill
                    style={{ objectFit: "contain" }}
                    priority
                  />
                </Box>
              </Box>
              <Typography
                className={sora.className}
                variant="h6"
                sx={{ fontSize: "0.9rem" }}
              >
                Invitado
              </Typography>
            </CardContent>

            {/* Right Column - Navigation */}
            <CardActions
              sx={{
                flex: 1,
                bgcolor: "#e0e0e0",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                width: "100%",
              }}
            >
              <List sx={{ width: "100%" }}>
                {menuItems.map(({ title, url, icon, onClick }) => (
                  <ListItem
                    key={title}
                    disablePadding
                  >
                    <ListItemButton
                      LinkComponent={Link}
                      href={url || "#"}
                      onClick={onClick}
                      sx={{
                        width: "100%",
                        px: { xs: 0, sm: 1 },
                        overflow: "hidden",
                        whiteSpace: "normal",
                      }}
                    >
                      <ListItemIcon>{icon}</ListItemIcon>
                      <ListItemText primary={title} />
                    </ListItemButton>
                  </ListItem>
                ))}
              </List>
            </CardActions>
          </Box>
        </Paper>
      </Box>
    </>
  );
};

export default MenuInvitados;
