"use client";

import Link from "next/link";
import Swal from "sweetalert2";
import { useState } from "react";
import Navbar from "@/app/components/banner/Navbar";
import { Sora } from "next/font/google";
import HomeIcon from "@mui/icons-material/Home";
import UTurnRightIcon from "@mui/icons-material/UTurnRight";
import WidgetsOutlinedIcon from "@mui/icons-material/WidgetsOutlined";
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
import {
  AppBar,
  Box,
  Button,
  CssBaseline,
  IconButton,
  Menu,
  MenuItem,
  Toolbar,
  Typography,
} from "@mui/material";

const sora = Sora({
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800"],
});

const BannerInvitados = () => {
  const [mobileMenuAnchor, setMobileMenuAnchor] = useState(null);

  const handleOpenNavMenu = (event) => {
    setMobileMenuAnchor(event.currentTarget);
  };

  const handleCloseNavMenu = () => {
    setMobileMenuAnchor(null);
  };

  const page = [
    {
      title: "PRODUCTOS",
      url: "/accesoInvitados/productos",
      icon: <ShoppingBag />,
    },
    {
      title: "ASIGNACIONES",
      url: "/accesoInvitados/asignaciones",
      icon: <ListAlt />,
    },
  ];

  return (
    <>
      <CssBaseline />
      <Box sx={{ flexGrow: 1 }}>
        <AppBar
          position="static"
          sx={{ bgcolor: "#262626" }}
        >
          <Toolbar
            sx={{
              flexWrap: { xs: "wrap", md: "wrap" },
              overflowX: "hidden",
            }}
          >
            <IconButton
              color="inherit"
              onClick={handleOpenNavMenu}
              sx={{ display: { xs: "flex", md: "none" } }}
            >
              <WidgetsOutlinedIcon />
            </IconButton>

            <Box sx={{ display: { xs: "none", md: "flex" } }}>
              {page.map((link) => (
                <Button
                  sx={{ fontSize: "15px" }}
                  color="inherit"
                  size="large"
                  key={link.title}
                  component={Link}
                  href={link.url || "#"}
                  onClick={link.onClick}
                >
                  {link.title}
                </Button>
              ))}
            </Box>

            <Typography
              variant="h6"
              sx={{ flexGrow: 1 }}
            />

            <Button
              title="Ir al menú"
              aria-label="Ir al menú"
              component={Link}
              href="/accesoInvitados/menuInvitados"
              color="inherit"
            >
              <HomeIcon fontSize="large" />
            </Button>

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

        {/* Menú Móvil: SE MUESTRA CUANDO SE REDUCE LA PANTALLA */}
        <Menu
          id="menu-mobile"
          anchorEl={mobileMenuAnchor}
          open={Boolean(mobileMenuAnchor)}
          onClose={handleCloseNavMenu}
          sx={{ display: { xs: "block", md: "none" } }}
          slotProps={{
            list: { "aria-labelledby": "menu-mobile-button" }
          }}
        >
          <Navbar page={page} />
        </Menu>
      </Box>
    </>
  );
};

export default BannerInvitados;
