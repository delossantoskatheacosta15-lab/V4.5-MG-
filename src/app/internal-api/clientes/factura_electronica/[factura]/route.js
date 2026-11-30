import { Conexion } from "@/conexion";

export const dynamic = "force-dynamic";

const jsonResponse = (data, status = 200) =>
  Response.json(data, {
    status,
    headers: { "Cache-Control": "no-store" },
  });

const leerJson = async (url) => {
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) return null;

  const data = await response.json();
  return Array.isArray(data) ? data : null;
};

export async function GET(request, { params }) {
  try {
    const { factura } = await params;
    const api = Conexion.url;
    const facturaCodificada = encodeURIComponent(factura);
    const urlElectronica = `${api}/clientes/factura_electronica/${facturaCodificada}`;
    const responseElectronica = await fetch(urlElectronica, { cache: "no-store" });

    if (responseElectronica.ok) {
      return new Response(await responseElectronica.text(), {
        status: responseElectronica.status,
        headers: {
          "Content-Type": responseElectronica.headers.get("content-type") || "application/json",
          "Cache-Control": "no-store",
        },
      });
    }

    const cliente = request.nextUrl.searchParams.get("cliente")?.trim();
    let lineas = await leerJson(
      `${api}/clientes/factura_lineas/${facturaCodificada}`,
    );
    if (!lineas?.length && cliente) {
      const facturas = await leerJson(
        `${api}/clientes/facturas/${encodeURIComponent(cliente)}`,
      );
      lineas = facturas?.filter(
        (row) => String(row.FACTURA).trim().toUpperCase() === factura.trim().toUpperCase(),
      );
    }

    if (!lineas?.length) {
      return new Response(await responseElectronica.text(), {
        status: responseElectronica.status,
        headers: {
          "Content-Type": responseElectronica.headers.get("content-type") || "application/json",
          "Cache-Control": "no-store",
        },
      });
    }

    const clienteCodigo = cliente || lineas[0]?.CLIENTE;
    const clientes = clienteCodigo
      ? await leerJson(
          `${api}/clientes/listar/${encodeURIComponent(clienteCodigo)}`,
        )
      : null;
    const datosCliente = clientes?.[0] || {};
    const lineasConCliente = lineas.map((linea) => ({
      ...linea,
      NOMBRE: linea.NOMBRE || datosCliente.NOMBREALIAS || "",
      ALIAS: linea.ALIAS || datosCliente.NOMBREALIAS || "",
      CONTRIBUYENTE: linea.CONTRIBUYENTE || datosCliente.CLIENTE || clienteCodigo,
      COD_CLIE: linea.COD_CLIE || datosCliente.CLIENTE || clienteCodigo,
      NIT_RECEPTOR: linea.NIT_RECEPTOR || datosCliente.CLIENTE || clienteCodigo,
      TEL1: linea.TEL1 || datosCliente.TELEFONO1 || "",
      DIRECCION: linea.DIRECCION || datosCliente.DIRECCION || "",
      CIUDAD: linea.CIUDAD || datosCliente.CIUDAD || "",
      DEPARTAMENTO: linea.DEPARTAMENTO || datosCliente.DEPARTAMENTO || "",
      VENDEDOR: linea.VENDEDOR || datosCliente.VENDEDOR || "",
      NOM_VEN: linea.NOM_VEN || datosCliente.NOMVENDEDOR || "",
      FECHA: linea.FECHA || linea.FECHA_DESPACHO || null,
      TOTAL_FACTURA:
        linea.TOTAL_FACTURA ??
        (Number(linea.TOTAL_MERCADERIA || 0) + Number(linea.TOTAL_IMPUESTO1 || 0)),
    }));

    return jsonResponse(lineasConCliente);
  } catch (error) {
    console.warn("No fue posible obtener los datos del PDF de factura:", error);
    return jsonResponse(
      { error: "El servidor de la aplicación no pudo conectarse con la API de facturas" },
      502,
    );
  }
}
