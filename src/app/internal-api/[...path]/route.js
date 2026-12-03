import { URL_API_SERVIDOR as API_URL } from "@/conexion";

export const dynamic = "force-dynamic";
export const revalidate = 0;

// Proxy del navegador hacia el backend FastAPI.
// Todas las llamadas a /api/* (que no tengan una ruta propia en app/api)
// llegan aquí por el rewrite de next.config.mjs.
//
// Importante: el backend redirige entre "/ruta" y "/ruta/" (307) con la URL
// completa del backend. Si esa redirección llegara al navegador, este iría
// directo al backend y CORS la bloquearía. Por eso la redirección se sigue
// aquí, en el servidor (fetch con redirect: "follow").

const HEADERS_PETICION = ["content-type", "accept", "authorization"];
// Encabezados que no deben copiarse en la respuesta (los maneja el servidor)
const HEADERS_OMITIDOS = new Set([
  "connection",
  "keep-alive",
  "transfer-encoding",
  "content-encoding",
  "content-length",
  "set-cookie",
]);

async function forward(request, { params }) {
  const { path = [] } = await params;
  const incomingUrl = new URL(request.url);
  // Conservar la "/" final tal como la pidió la app: el backend distingue
  // "/ruta" de "/ruta/" y, si no coincide, responde con una redirección.
  const barraFinal = incomingUrl.pathname.endsWith("/") ? "/" : "";
  const target = `${API_URL}/${path.map(encodeURIComponent).join("/")}${barraFinal}${incomingUrl.search}`;
  const method = request.method.toUpperCase();

  try {
    const headers = new Headers();
    for (const nombre of HEADERS_PETICION) {
      const valor = request.headers.get(nombre);
      if (valor) headers.set(nombre, valor);
    }

    const esLectura = ["GET", "HEAD"].includes(method);
    const opciones = {
      method,
      headers,
      // Blob (no ArrayBuffer): si el backend redirige un POST/PUT, fetch debe
      // reenviar el cuerpo; con ArrayBuffer falla ("detached ArrayBuffer").
      body: esLectura ? undefined : new Blob([await request.arrayBuffer()]),
      cache: "no-store",
      redirect: "follow",
    };
    let response;
    try {
      response = await fetch(target, opciones);
    } catch (errorConexion) {
      // Corte momentáneo de la conexión con el backend: las consultas
      // (GET/HEAD) se reintentan una vez. Las escrituras no, para no
      // duplicar nada.
      if (!esLectura) throw errorConexion;
      await new Promise((r) => setTimeout(r, 400));
      response = await fetch(target, opciones);
    }
    const body = method === "HEAD" || response.status === 204
      ? null
      : await response.arrayBuffer();

    const headersRespuesta = new Headers();
    response.headers.forEach((valor, nombre) => {
      if (!HEADERS_OMITIDOS.has(nombre.toLowerCase())) headersRespuesta.set(nombre, valor);
    });
    if (!headersRespuesta.has("content-type")) {
      headersRespuesta.set("content-type", "application/json");
    }
    headersRespuesta.set("cache-control", "no-store");

    return new Response(body, { status: response.status, headers: headersRespuesta });
  } catch (error) {
    // Solo el inicio de la ruta: la URL completa puede llevar credenciales
    // (p. ej. el login usa /usuarios/listar/<usuario>/<clave>).
    console.warn(`Proxy API ${method} /${path.slice(0, 2).join("/")}/…:`, error.message);
    return Response.json(
      { error: "El servidor de la aplicación no pudo consultar la API." },
      { status: 502, headers: { "Cache-Control": "no-store" } },
    );
  }
}

export const GET = forward;
export const POST = forward;
export const PUT = forward;
export const PATCH = forward;
export const DELETE = forward;
