// Respuesta JSON sin caché del navegador.
//
// Nota: NO comprimir aquí manualmente. Next.js elimina el encabezado
// Content-Encoding de las rutas y el navegador recibiría datos ilegibles.
// En producción (`next start` / Docker) Next ya comprime con gzip.

// Guarda el JSON serializado de cada arreglo mientras siga en el caché,
// para no volver a convertir 23 MB a texto en cada petición.
const serializados = (globalThis.__jsonSerializado ??= new WeakMap());

export function respuestaJson(_request, data, status = 200) {
  const esObjeto = data !== null && typeof data === "object";
  let cuerpo = esObjeto ? serializados.get(data) : undefined;
  if (cuerpo === undefined) {
    cuerpo = JSON.stringify(data);
    if (esObjeto) serializados.set(data, cuerpo);
  }

  return new Response(cuerpo, {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}
