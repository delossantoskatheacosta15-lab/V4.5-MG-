// app/api/clientes/listar/route.js
//
// Lista completa de clientes (~15.700 clientes, ~10 MB, ~3 s en el backend).
// Se guarda en memoria del servidor: abrir el buscador de clientes responde de
// inmediato y, si la copia tiene más de unos segundos, se actualiza en segundo
// plano (ver src/lib/cacheBackend.js).
//
// Solo atiende /api/clientes/listar (sin código). /api/clientes/listar/<código>
// sigue yendo directo al backend por el proxy.
import { Conexion } from "@/conexion";
import { respuestaJson } from "@/lib/respuestaJson";
import { conCache } from "@/lib/cacheBackend";

export const dynamic = "force-dynamic";

const CLAVE = "clientes/listar";

async function obtenerClientes() {
  const res = await fetch(`${Conexion.url}/clientes/listar/`, { cache: "no-store" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  if (!Array.isArray(data)) throw new Error("Respuesta inválida del servidor");
  return data;
}

// Refrescar cada 9 minutos (la copia se descarta a los 10) para que nadie
// tenga que esperar los ~3 s de la consulta completa.
function mantenerCacheCaliente() {
  if (globalThis.__clientesCacheCaliente) return;
  globalThis.__clientesCacheCaliente = setInterval(() => {
    conCache(CLAVE, obtenerClientes, { refrescar: true }).catch(() => {});
  }, 9 * 60 * 1000);
  globalThis.__clientesCacheCaliente.unref?.();
}

export async function GET(request) {
  try {
    mantenerCacheCaliente();
    const refrescar = new URL(request.url).searchParams.get("refrescar") === "1";
    return respuestaJson(request, await conCache(CLAVE, obtenerClientes, { refrescar }));
  } catch {
    return respuestaJson(request, { error: "Error al obtener clientes" }, 500);
  }
}
