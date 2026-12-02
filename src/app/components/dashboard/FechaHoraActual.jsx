"use client";

import { useEffect, useState } from "react";

// Muestra la fecha u hora del navegador una vez montado el componente.
//
// No usar `new Date()` directamente al dibujar: en producción la página se
// pre-genera al compilar, y la hora del servidor no coincide con la del
// navegador (error de hidratación #418 de React).
export default function FechaHoraActual({ tipo = "hora" }) {
  const [texto, setTexto] = useState("");

  useEffect(() => {
    const ahora = new Date();
    setTexto(
      tipo === "fecha"
        ? ahora.toLocaleDateString("es-ES")
        : ahora.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }),
    );
  }, [tipo]);

  return <span suppressHydrationWarning>{texto}</span>;
}
