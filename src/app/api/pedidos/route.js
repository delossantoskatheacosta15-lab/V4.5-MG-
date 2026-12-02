// app/api/pedidos/route.js
import { Conexion } from "@/conexion";

export async function GET() {
  try {
    const res = await fetch(`${Conexion.url}/pedidos/listar`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    return new Response(JSON.stringify(data), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: "Error al obtener pedidos" }), {
      status: 500,
    });
  }
}

// POST - Guardar pedido
export async function POST(req) {
  try {
    // leer el body que viene en el request
    const body = await req.json();

    // enviar el pedido al backend
    const res = await fetch(`${Conexion.url}/pedidos/encabezado_pedido`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      throw new Error(`Error al guardar el pedido (HTTP ${res.status})`);
    }
    const data = await res.json();

    return new Response(JSON.stringify(data), {
      status: 201,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: "Error al guardar pedido",
        details: error.message,
      }),
      { status: 500 }
    );
  }
}
