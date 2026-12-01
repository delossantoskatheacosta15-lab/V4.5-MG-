const URL_API_SERVIDOR = "http://172.20.20.3:8001";

export const Conexion = {
  // El navegador usa el proxy local de Next para evitar el bloqueo CORS.
  // Las llamadas ejecutadas en el servidor usan directamente la API interna.
  url: typeof window === "undefined" ? URL_API_SERVIDOR : "/api",
  urlBackend: URL_API_SERVIDOR,
};

// ELIMINAR CUANDO NO SE NECESITE MAS, CUANDO YA SOLO SE UTILICE LA DE ARRIBA. POR AHORA, ESTA ES LA QUE SE USA PARA GUARDAR LOS PEDIDOS DEL MODULO 'crearPedido'.
export const Global = {
  url: "https://192.168.1.3:3010/api",
};
