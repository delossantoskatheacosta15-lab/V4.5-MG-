import { NextResponse } from "next/server";

// Rutas públicas (que no requieren login)
const publicRoutes = ["/" /* "/components/ingresos/" */];

/* AQUI SE INDICA QUE RUTAS ESPECIFICAS SE DEBEN PROTEGER. EN ESTE CASO: TODAS LAS QUE ESTÁN DENTRO DE LA CARPETA "/start/" */
export const config = {
  matcher: ["/start/:path*"], // Rutas protegidas
};

export function middleware(request) {
  const { pathname } = request.nextUrl;

  // Si es una ruta pública, deja pasar
  if (publicRoutes.includes(pathname)) {
    return NextResponse.next();
  }

  // Verificar si tiene la cookie de autenticación
  const auth = request.cookies.get("authTokens");

  // Si NO está autenticado, redirigir al login
  if (!auth) {
    const loginUrl = new URL("/", request.url);
    return NextResponse.redirect(loginUrl);
  }

  // Si está autenticado, dejar continuar
  return NextResponse.next();
}
