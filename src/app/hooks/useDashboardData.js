// 📁 src/hooks/useDashboardData.js
import { useMemo } from "react";

// Asegurarnos de que los datos estén definidos
const VENTAS_DATA = [
  {
    mes: "Ene",
    ventas: 45,
    ingresos: 42000,
    crecimiento: 12,
    clientes: 28,
    tickets: 52,
  },
  {
    mes: "Feb",
    ventas: 52,
    ingresos: 48900,
    crecimiento: 15,
    clientes: 32,
    tickets: 61,
  },
  {
    mes: "Mar",
    ventas: 38,
    ingresos: 38000,
    crecimiento: -5,
    clientes: 25,
    tickets: 45,
  },
  {
    mes: "Abr",
    ventas: 67,
    ingresos: 62300,
    crecimiento: 28,
    clientes: 45,
    tickets: 78,
  },
  {
    mes: "May",
    ventas: 71,
    ingresos: 68900,
    crecimiento: 32,
    clientes: 48,
    tickets: 83,
  },
  {
    mes: "Jun",
    ventas: 84,
    ingresos: 78200,
    crecimiento: 41,
    clientes: 52,
    tickets: 95,
  },
];

export const useDashboardData = (timeRange) => {
  const filteredVentasData = useMemo(() => {
    if (!timeRange) return VENTAS_DATA; // Valor por defecto si timeRange es undefined

    if (timeRange === "3m") return VENTAS_DATA.slice(-3);
    if (timeRange === "6m") return VENTAS_DATA.slice(-6);
    return VENTAS_DATA;
  }, [timeRange]);

  const metricas = useMemo(() => {
    // Calcular métricas de forma segura
    const totalVentas = filteredVentasData.reduce(
      (sum, item) => sum + (item?.ventas || 0),
      0
    );
    const totalIngresos = filteredVentasData.reduce(
      (sum, item) => sum + (item?.ingresos || 0),
      0
    );
    const crecimientoPromedio =
      filteredVentasData.reduce(
        (sum, item) => sum + (item?.crecimiento || 0),
        0
      ) / filteredVentasData.length;
    const ventasMesActual =
      filteredVentasData[filteredVentasData.length - 1]?.ventas || 0;
    const ingresosMesActual =
      filteredVentasData[filteredVentasData.length - 1]?.ingresos || 0;

    return {
      totalVentas,
      totalIngresos,
      crecimientoPromedio,
      ventasMesActual,
      ingresosMesActual,
    };
  }, [filteredVentasData]);

  return { filteredVentasData, metricas };
};
