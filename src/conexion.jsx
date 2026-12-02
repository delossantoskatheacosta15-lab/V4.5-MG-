// URL del backend FastAPI. Se puede cambiar con la variable de entorno API_URL
// (archivo .env o docker-compose) sin tocar el código.
export const URL_API_SERVIDOR =
  process.env.API_URL || "http://172.20.20.3:8001";

export const Conexion = {
  // El navegador usa el proxy local de Next para evitar el bloqueo CORS.
  // Las llamadas ejecutadas en el servidor usan directamente la API interna.
  url: typeof window === "undefined" ? URL_API_SERVIDOR : "/api",
};
