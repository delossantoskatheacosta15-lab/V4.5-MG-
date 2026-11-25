// app/api/asignaciones/route.js - MODIFICAR
import { Conexion } from "@/conexion";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const pedidoId = searchParams.get("pedidoId");

    let url = `${Conexion.url}/pedidos_gestion/listar/`;

    const res = await fetch(url);
    if (!res.ok) throw new Error("Error al obtener los datos del servidor");

    const data = await res.json();

    // Filtrar por pedido si se especificó
    let filteredData = data;
    if (pedidoId) {
      filteredData = data.filter((item) => item.PEDIDO === pedidoId);
    }

    return new Response(JSON.stringify(filteredData), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("GET /api/asignaciones:", error);
    return new Response(
      JSON.stringify({ error: "Error al obtener los datos" }),
      { status: 500 },
    );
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
