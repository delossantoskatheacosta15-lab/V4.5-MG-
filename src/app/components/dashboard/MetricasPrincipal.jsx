import KpiCard from "./KpiCard";

const MetricasPrincipal = ({ metricas, timeRange, activeTab }) => {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-1 mb-2">
      <KpiCard
        title="Ventas Totales"
        value={metricas.totalVentas.toString()}
        subtitle={`${
          timeRange === "3m" ? "3" : timeRange === "6m" ? "6" : "12"
        } meses`}
        trend={metricas.crecimientoPromedio}
        icon="💰"
        theme={activeTab}
        compact
      />
      <KpiCard
        title="Ingresos"
        value={`$${(metricas.totalIngresos / 1000).toFixed(0)}K`}
        subtitle="Totales"
        trend={22}
        icon="📈"
        theme={activeTab}
        compact
      />
      <KpiCard
        title="Ventas Mes"
        value={metricas.ventasMesActual.toString()}
        subtitle="Actual"
        trend={18}
        icon="📦"
        theme={activeTab}
        compact
      />
      <KpiCard
        title="Ingresos Mes"
        value={`$${(metricas.ingresosMesActual / 1000).toFixed(1)}K`}
        subtitle="Mes actual"
        trend={15}
        icon="💳"
        theme={activeTab}
        compact
      />
    </div>
  );
};

export default MetricasPrincipal;
