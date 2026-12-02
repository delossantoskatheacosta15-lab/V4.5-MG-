// app/api/empleadosAdmin/route.js
import { Conexion } from "@/conexion";

export async function GET() {
  try {
    const res = await fetch(
      `${Conexion.url}/pedidos_gestion/listar_empleados_admin/`
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    return new Response(JSON.stringify(data), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({ error: "Error al obtener empleados" }),
      {
        status: 500,
      }
    );
  }
}
