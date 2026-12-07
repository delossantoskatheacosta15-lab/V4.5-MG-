"use client";

// Igual que useState, pero recuerda el valor mientras la pestaña esté abierta
// (sessionStorage), por pantalla. Sirve para cajas de búsqueda y filtros: al
// entrar a un pedido y volver, siguen como el usuario los dejó.

import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export default function useEstadoRecordado(nombre, inicial) {
  const pathname = usePathname();
  const clave = `estado:${pathname}:${nombre}`;
  const [valor, setValorInterno] = useState(inicial);

  // Se restaura después de montar (en el servidor no hay sessionStorage)
  useEffect(() => {
    try {
      const guardado = sessionStorage.getItem(clave);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (guardado !== null) setValorInterno(JSON.parse(guardado));
    } catch {
      // valor guardado dañado: se ignora
    }
  }, [clave]);

  const setValor = useCallback(
    (nuevo) => {
      setValorInterno((anterior) => {
        const v = typeof nuevo === "function" ? nuevo(anterior) : nuevo;
        try {
          sessionStorage.setItem(clave, JSON.stringify(v));
        } catch {
          // sin sessionStorage: solo no se recuerda
        }
        return v;
      });
    },
    [clave],
  );

  return [valor, setValor];
}
