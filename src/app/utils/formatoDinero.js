// Formato de valores de dinero para toda la app: sin signo $ y sin decimales.
// Ej: 1234567.89 -> "1.234.568"
export const formatoDinero = (valor) => {
  if (valor === null || valor === undefined || valor === "") return "0";

  // Si ya viene formateado con separador de miles (ej. "1.234.567"),
  // se devuelve igual para no reinterpretar los puntos como decimales.
  if (typeof valor === "string" && /^-?\d{1,3}([.,]\d{3})+$/.test(valor.trim())) {
    return valor.trim();
  }

  const numero = Number(valor);
  if (isNaN(numero)) return "0";
  return Math.round(numero).toLocaleString("es-CO");
};
