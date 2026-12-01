import "./style/globals.css";
import theme from "./style/style.jsx";
import { Sora } from "next/font/google";
import { AuthProvider } from "@/context/authContext";
import { Box, CssBaseline, ThemeProvider } from "@mui/material";
import Footer from "./components/footer/Footer";

const sora = Sora({
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800"],
});

export const metadata = {
//   title: "MG-LOCAL",
//   description: "Sistema que reeplaza el sistema de pedidos de la empresa MG",
  title: {
    template: '%s | MG', // El %s será reemplazado por el título de la página
    default: 'MG-LOCAL-WEB', // Lo que sale si la página no tiene título
  },
  description: 'Sistema interno de gestión de pedidos y operaciones de Miguel Gómez y Cía.',
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="es"
      style={{ height: "100%" }}
    >
      <body
        className={sora.className}
        style={{ height: "100%", margin: 0 }}
      >
        <AuthProvider>
          <ThemeProvider theme={theme}>
            <CssBaseline />
            <Box
              sx={{
                minHeight: "100vh",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <Box
                component="main"
                sx={{ flex: 1 }}
              >
                {children}
              </Box>
              <Footer />
            </Box>
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
