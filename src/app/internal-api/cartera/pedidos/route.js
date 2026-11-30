import { Conexion } from "@/conexion";

export const dynamic = "force-dynamic";

const responder = async (response) => {
  const body = await response.text();
  return new Response(body, {
    status: response.status,
    headers: {
      "Content-Type": response.headers.get("content-type") || "application/json",
      "Cache-Control": "no-store",
    },
  });
};

export async function GET() {
  try {
    const response = await fetch(
      `${Conexion.url}/pedidos/seguimiento_autorizar_cartera`,
      { cache: "no-store" }
    );
    return responder(response);
  } catch (error) {
    console.error("GET /internal-api/cartera/pedidos no pudo contactar la API:", error);
    return Response.json(
      { error: "El servidor de la aplicación no pudo conectarse con la API de pedidos" },
      { status: 502, headers: { "Cache-Control": "no-store" } }
    );
  }
}

export async function POST(request) {
  try {
    const query = new URL(request.url).search;
    const response = await fetch(
      `${Conexion.url}/pedidos/autorizar_cartera${query}`,
      { method: "POST", cache: "no-store" }
    );
    return responder(response);
  } catch (error) {
    console.error("POST /internal-api/cartera/pedidos no pudo contactar la API:", error);
    return Response.json(
      { error: "El servidor de la aplicación no pudo conectarse con la API de pedidos" },
      { status: 502, headers: { "Cache-Control": "no-store" } }
    );
  }
}
