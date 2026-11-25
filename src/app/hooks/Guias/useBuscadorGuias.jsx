// hooks/useBuscadorGuias.js
import { useState, useCallback, useRef } from "react";

export const useBuscadorGuias = ({ cargarGuiasPaginadas }) => {
  const [terminoBusqueda, setTerminoBusqueda] = useState("");
  const [buscando, setBuscando] = useState(false);
  const timeoutRef = useRef(null);

  // Debounce para búsqueda (300ms)
  const buscarConDebounce = useCallback(
    (nuevoTermino) => {
      setTerminoBusqueda(nuevoTermino);

      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = setTimeout(async () => {
        setBuscando(true);
        try {
          await cargarGuiasPaginadas(1, nuevoTermino);
        } catch (error) {
          console.error("Error buscando:", error);
        } finally {
          setBuscando(false);
        }
      }, 300);
    },
    [cargarGuiasPaginadas]
  );

  const limpiarBusqueda = useCallback(() => {
    setTerminoBusqueda("");
    cargarGuiasPaginadas(1);
  }, [cargarGuiasPaginadas]);

  return {
    terminoBusqueda,
    buscando,
    buscarConDebounce,
    limpiarBusqueda,
  };
};
