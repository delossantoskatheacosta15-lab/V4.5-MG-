// URL del backend FastAPI. Se puede cambiar con la variable de entorno API_URL.
const API_URL = process.env.API_URL || "http://172.20.20.3:8001";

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

  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${API_URL}/:path*`,
      },
    ];
  },
};

export default nextConfig;
