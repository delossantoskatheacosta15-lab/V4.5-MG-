"use client";

import { useState, useCallback } from "react";
import { Conexion } from "@/conexion";

export const useFacturas = () => {
  const [facturasDelCliente, setFacturasDelCliente] = useState([]);

  const cargarFacturasDelCliente = useCallback(async (cliente) => {
    if (!cliente) return;

    try {
      const response = await fetch(
        `${Conexion.url}/clientes/facturas/${cliente}`
      );
      if (!response.ok) throw new Error("Error al cargar facturas");
      const data = await response.json();
      setFacturasDelCliente(data);
      return data;
    } catch (error) {
      console.error("Error cargando facturas:", error);
      throw error;
    }
  }, []);

  return { 
    facturasDelCliente, 
    cargarFacturasDelCliente 
  };
};