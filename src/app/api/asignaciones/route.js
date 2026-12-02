// app/api/asignaciones/route.js
import { Conexion } from "@/conexion";
import { respuestaJson } from "@/lib/respuestaJson";
import { conCache, invalidarCache } from "@/lib/cacheBackend";

export const dynamic = "force-dynamic";

const CLAVE = "pedidos_gestion/listar";

// El backend devuelve TODAS las gestiones (~23 MB, ~8 s), por eso se guarda
// en caché del servidor. Ver src/lib/cacheBackend.js.
const obtenerGestiones = async () => {
  const res = await fetch(`${Conexion.url}/pedidos_gestion/listar/`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Error al obtener los datos del servidor");
  const data = await res.json();
  if (!Array.isArray(data)) throw new Error("Respuesta inválida del servidor");
  return data;
};

// GET /api/asignaciones                -> todas las gestiones
// GET /api/asignaciones?pedidoId=X     -> solo las de ese pedido
// GET /api/asignaciones?refrescar=1    -> ignora el caché (después de editar)
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const pedidoId = searchParams.get("pedidoId");
    const refrescar = searchParams.get("refrescar") === "1";

    const data = await conCache(CLAVE, obtenerGestiones, { refrescar });

    if (!pedidoId) return respuestaJson(request, data);

    const buscado = pedidoId.trim().toUpperCase();
    return respuestaJson(request, 
      data.filter((item) => String(item.PEDIDO ?? "").trim().toUpperCase() === buscado)
    );
  } catch (error) {
    console.error("GET /api/asignaciones:", error);
    return respuestaJson(request, { error: "Error al obtener los datos" }, 500);
  }
}

export async function POST(req) {
  try {
    const nuevaAsignacion = await req.json();

    const res = await fetch(`${Conexion.url}/pedidos_gestion/crear`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(nuevaAsignacion),
    });

    if (!res.ok) throw new Error("Error al guardar la asignación");

    const data = await res.json();
    invalidarCache(CLAVE);

    return new Response(JSON.stringify(data), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("POST /api/asignaciones:", error);
    return new Response(
      JSON.stringify({ error: "Error al guardar la asignación" }),
      { status: 500 },
    );
  }
}
