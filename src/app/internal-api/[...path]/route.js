import { URL_API_SERVIDOR as API_URL } from "@/conexion";

export const dynamic = "force-dynamic";
export const revalidate = 0;

async function forward(request, { params }) {
  const { path = [] } = await params;
  const incomingUrl = new URL(request.url);
  const target = `${API_URL}/${path.map(encodeURIComponent).join("/")}${incomingUrl.search}`;
  const method = request.method.toUpperCase();

  try {
    const headers = new Headers();
    const contentType = request.headers.get("content-type");
    if (contentType) headers.set("content-type", contentType);

    const response = await fetch(target, {
      method,
      headers,
      body: ["GET", "HEAD"].includes(method) ? undefined : await request.arrayBuffer(),
      cache: "no-store",
    });
    const body = method === "HEAD" || response.status === 204
      ? null
      : await response.arrayBuffer();

    return new Response(body, {
      status: response.status,
      headers: {
        "Content-Type": response.headers.get("content-type") || "application/json",
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.warn(`Proxy API ${method} ${target}:`, error.message);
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
