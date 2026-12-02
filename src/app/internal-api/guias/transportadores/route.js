import { URL_API_SERVIDOR as API_URL } from "@/conexion";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    const response = await fetch(`${API_URL}/guias/transportadores/`, {
      cache: "no-store",
    });
    const body = await response.text();

    return new Response(body, {
      status: response.status,
      headers: {
        "Content-Type": response.headers.get("content-type") || "application/json",
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.warn("GET /internal-api/guias/transportadores:", error.message);
    return Response.json(
      { error: "El servidor de la aplicación no pudo consultar la API de transportadores" },
      { status: 502, headers: { "Cache-Control": "no-store" } }
    );
  }
}
