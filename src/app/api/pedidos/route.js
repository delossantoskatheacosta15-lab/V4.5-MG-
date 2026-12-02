// app/api/pedidos/route.js
import { Conexion } from "@/conexion";
import { respuestaJson } from "@/lib/respuestaJson";
import { conCache, invalidarCache, edadCache } from "@/lib/cacheBackend";

export const dynamic = "force-dynamic";

const CLAVE = "pedidos/listar";
const FRESCO_BUSQUEDA_MS = 15 * 1000;

const obtenerPedidos = async () => {
  const res = await fetch(`${Conexion.url}/pedidos/listar`, { cache: "no-store" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  if (!Array.isArray(data)) throw new Error("Respuesta inválida del servidor");
  return data;
};

const normalizar = (valor) => String(valor ?? "").trim().toUpperCase();

// GET /api/pedidos              -> lista completa (con caché)
// GET /api/pedidos?pedidoId=X   -> solo ese pedido (arreglo de 0 o 1 elemento)
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const pedidoId = searchParams.get("pedidoId");
    const refrescar = searchParams.get("refrescar") === "1";

    if (!pedidoId) {
      return respuestaJson(request, await conCache(CLAVE, obtenerPedidos, { refrescar }));
    }

    // Búsqueda de un pedido: se exige un caché reciente, y si no aparece
    // (p. ej. un pedido recién creado) se consulta de nuevo al backend.
    const buscado = normalizar(pedidoId);
    const buscar = (lista) => lista.filter((p) => normalizar(p.PEDIDO) === buscado);

    const reciente = !refrescar && edadCache(CLAVE) < FRESCO_BUSQUEDA_MS;
    let lista = await conCache(CLAVE, obtenerPedidos, { refrescar: !reciente });
    let resultado = buscar(lista);

    if (resultado.length === 0 && reciente) {
      lista = await conCache(CLAVE, obtenerPedidos, { refrescar: true });
      resultado = buscar(lista);
    }

    return respuestaJson(request, resultado);
  } catch (error) {
    return respuestaJson(request, { error: "Error al obtener pedidos" }, 500);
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
    invalidarCache(CLAVE);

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
