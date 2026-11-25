"use client";

import { useRouter } from "next/navigation";
import { useState, useCallback } from "react";
import Box from "@mui/material/Box";
import Grid2 from "@mui/material/Grid2";
import Banner from "@/app/components/banner/Banner";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/shadcn/components/ui/tabs";

// Hooks personalizados
import { useDashboardData } from "@/app/hooks/useDashboardData";

// Componentes personalizados
import DashboardHeader from "@/app/components/dashboard/DashboardHeader";
import MetricasPrincipal from "@/app/components/dashboard/MetricasPrincipal";
import TabGeneral from "@/app/components/dashboard/TabGeneral";
import TabVentas from "@/app/components/dashboard/TabVentas";
import ReportesDinamicos from "@/app/components/dashboard/ReportsSection";

//Reemplaza todas las definiciones individuales
import {
  sectionThemes,
  CATEGORIAS_DATA,
  TRANSACCIONES_RECIENTES,
  METAS_DATA,
} from "@/app/start/dashboard/constants";

export default function DashboardInformes() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("general");
  const [timeRange, setTimeRange] = useState("6m");
  const [loading, setLoading] = useState(false);

  //USA EL HOOK PERSONALIZADO
  const { filteredVentasData, metricas } = useDashboardData(timeRange);
  const currentTheme = sectionThemes[activeTab] || sectionThemes.general;

  //MANEJO DE LOADING
  const handleRefresh = useCallback(async () => {
    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      window.location.reload();
    } catch (error) {
      console.error("Error al actualizar:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <>
      <Banner />

      <Box className="container">
        <Box>
          <Grid2
            container
            direction="column"
            sx={{ backgroundColor: "#ffffff", padding: 2 }}
          >
            {/* HEADER MODULAR */}
            <DashboardHeader
              onRefresh={handleRefresh}
              timeRange={timeRange}
              onTimeRangeChange={setTimeRange}
              loading={loading}
            />

            {/* CONTENIDO PRINCIPAL */}
            <Grid2 xs={12} sx={{ flexGrow: 1, width: "100%" }}>
              <div
                className={`min-h-screen transition-all duration-500 ${currentTheme.bg} p-4 sm:p-6`}
              >
                {/* MÉTRICAS PRINCIPALES */}
                <MetricasPrincipal
                  metricas={metricas}
                  timeRange={timeRange}
                  activeTab={activeTab}
                />

                {/* PESTAÑAS PRINCIPALES */}
                <Tabs
                  value={activeTab}
                  onValueChange={setActiveTab}
                  className="space-y-4"
                >
                  <TabsList className="grid w-full grid-cols-3 h-10 bg-white/60 backdrop-blur-sm border border-white/40">
                    <TabsTrigger
                      value="general"
                      className="text-xs data-[state=active]:bg-blue-100 data-[state=active]:text-blue-700"
                    >
                      General
                    </TabsTrigger>
                    <TabsTrigger
                      value="ventas"
                      className="text-xs data-[state=active]:bg-green-100 data-[state=active]:text-green-700"
                    >
                      Ventas
                    </TabsTrigger>
                    <TabsTrigger
                      value="reportes"
                      className="text-xs data-[state=active]:bg-rose-100 data-[state=active]:text-rose-700"
                    >
                      Reportes
                    </TabsTrigger>
                  </TabsList>

                  {/* PESTAÑA GENERAL */}
                  <TabsContent value="general" className="space-y-4">
                    <TabGeneral
                      filteredVentasData={filteredVentasData}
                      TRANSACCIONES_RECIENTES={TRANSACCIONES_RECIENTES}
                      METAS_DATA={METAS_DATA}
                      sectionThemes={sectionThemes}
                    />
                  </TabsContent>

                  {/* PESTAÑA VENTAS */}
                  <TabsContent value="ventas" className="space-y-4">
                    <TabVentas
                      filteredVentasData={filteredVentasData}
                      CATEGORIAS_DATA={CATEGORIAS_DATA}
                      sectionThemes={sectionThemes}
                    />
                  </TabsContent>

                  {/* PESTAÑA REPORTES */}
                  <TabsContent value="reportes" className="space-y-4">
                    <ReportesDinamicos />
                  </TabsContent>
                </Tabs>
              </div>
            </Grid2>
          </Grid2>
        </Box>
      </Box>
    </>
  );
}
