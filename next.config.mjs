// La URL del backend se define en src/conexion.jsx (variable de entorno API_URL).

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",

  // En producción se eliminan los console.log de depuración
  // (se conservan console.error y console.warn).
  compiler: {
    removeConsole:
      process.env.NODE_ENV === "production"
        ? { exclude: ["error", "warn"] }
        : false,
  },

  images: {
    unoptimized: true,
  },

  trailingSlash: true,

  // /api/* pasa por el proxy interno (src/app/internal-api/[...path]),
  // que sigue en el servidor las redirecciones del backend. Si se reenviara
  // directo al backend, sus redirecciones (/ruta -> /ruta/) llegarían al
  // navegador y CORS las bloquearía (pasaba en Consultar Guía).
  // Las rutas propias de src/app/api/* tienen prioridad sobre este rewrite.
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "/internal-api/:path*",
      },
    ];
  },
};

export default nextConfig;
