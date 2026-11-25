import { Conexion } from "@/conexion";

export async function GET() {
  try {
    const res = await fetch(
      `${Conexion.url}/pedidos_gestion/listar_tipos_gestion/`
    );
    if (!res.ok) {
      return new Response(
        JSON.stringify({ error: "Error en la API externa" }),
        { status: res.status }
      );
    }
    const data = await res.json();
    return new Response(JSON.stringify(data), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: "No se pudo conectar al servidor" }),
      { status: 500 }
    );
  }
}
