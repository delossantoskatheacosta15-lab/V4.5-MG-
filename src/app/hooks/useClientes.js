"use client";

import { useState, useCallback } from "react";
import { Conexion } from "@/conexion";

export const useClientes = () => {
  const [todosLosClientes, setTodosLosClientes] = useState([]);
  const [cargandoClientes, setCargandoClientes] = useState(false);

  const cargarTodosLosClientes = useCallback(async () => {
    setCargandoClientes(true);
    try {
      const response = await fetch(`${Conexion.url}/clientes/listar`);
      if (!response.ok) throw new Error("Error al cargar clientes");
      const data = await response.json();
      setTodosLosClientes(data);
      return data;
    } catch (error) {
      console.error("Error cargando clientes:", error);
      throw error;
    } finally {
      setCargandoClientes(false);
    }
  }, []);

  return {
    todosLosClientes,
    cargandoClientes,
    cargarTodosLosClientes,
  };
};
