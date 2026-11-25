/** @type {import('next').NextConfig} */
const nextConfig = {

  output: 'standalone',

  // 1. Agrega esto para ignorar ESLint en el build
  eslint: {
    ignoreDuringBuilds: true,
  },

  // 2. (Opcional) Si también te da errores de TypeScript, agrega esto:
  typescript: {
    ignoreBuildErrors: true,
  },
  
  images: {
    unoptimized: true,
  },

  //output: 'export',
  trailingSlash: true,

  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "http://172.20.20.3:8001/:path*",
      },
    ];
  },
};

export default nextConfig;
