"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shadcn/components/ui/card";
import LineChartComponent from "./LineChartComponent";
import {
  TRANSACCIONES_RECIENTES,
  METAS_DATA,
  sectionThemes,
} from "@/app/start/dashboard/constants";
import { formatoDinero } from "@/app/utils/formatoDinero";

const TabGeneral = ({ filteredVentasData = [] }) => {
  const totalVentas = filteredVentasData.reduce(
    (sum, item) => sum + (item?.ventas || 0),
    0
  );
  const totalIngresos = filteredVentasData.reduce(
    (sum, item) => sum + (item?.ingresos || 0),
    0
  );
  const ultimoMes = filteredVentasData[filteredVentasData.length - 1] || {};

  return (
    <div className="min-h-screen bg-slate-50 p-1">
      <div className="w-full space-y-1">
        {/* HEADER SUPER COMPACTO */}
        <div className="flex items-center justify-between bg-white rounded p-1.5 shadow-sm border">
          <div className="flex items-center gap-2">
            <div className="w-2 h-6 rounded bg-linear-to-r from-blue-500 to-cyan-500" />
            <h1 className="text-sm font-semibold text-gray-800">
              Dashboard General
            </h1>
            <div className="text-xs text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">
              {filteredVentasData.length} meses
            </div>
          </div>
          <div className="text-xs text-gray-500">
            {new Date().toLocaleTimeString("es-ES", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </div>
        </div>

        {/* LAYOUT PRINCIPAL COMPACTO */}
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-1">
          {/* COLUMNA IZQUIERDA - 25% */}
          <div className="xl:col-span-1 space-y-1">
            {/* MÉTRICAS RÁPIDAS COMPACTAS */}
            <Card className="bg-white rounded border shadow-sm">
              <CardContent className="p-2">
                <div className="grid grid-cols-2 gap-1">
                  <div className="text-center p-1.5 bg-blue-50 rounded border">
                    <div className="text-sm font-bold text-blue-700">
                      {totalVentas}
                    </div>
                    <div className="text-xs text-blue-600">Ventas</div>
                  </div>
                  <div className="text-center p-1.5 bg-green-50 rounded border">
                    <div className="text-sm font-bold text-green-700">
                      {(totalIngresos / 1000).toFixed(0)}K
                    </div>
                    <div className="text-xs text-green-600">Ingresos</div>
                  </div>
                  <div className="text-center p-1.5 bg-purple-50 rounded border">
                    <div className="text-sm font-bold text-purple-700">
                      {ultimoMes.clientes || 0}
                    </div>
                    <div className="text-xs text-purple-600">Clientes</div>
                  </div>
                  <div className="text-center p-1.5 bg-orange-50 rounded border">
                    <div className="text-sm font-bold text-orange-700">
                      {ultimoMes.crecimiento || 0}%
                    </div>
                    <div className="text-xs text-orange-600">Crecim.</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* CUMPLIMIENTO DE METAS COMPACTO */}
            <Card className="bg-white rounded border shadow-sm">
              <CardContent className="p-2">
                <div className="text-center p-1.5 bg-linear-to-r from-blue-50 to-green-50 rounded border mb-2">
                  <div className="text-base font-bold text-gray-900">
                    {METAS_DATA[METAS_DATA.length - 1]?.cumplimiento || 0}%
                  </div>
                  <div className="text-xs text-gray-600">Cumplimiento</div>
                </div>

                <div className="space-y-2">
                  {METAS_DATA.slice(-3)
                    .reverse()
                    .map((meta) => (
                      <div
                        key={meta.mes}
                        className="space-y-1"
                      >
                        <div className="flex justify-between text-xs">
                          <span className="font-medium">{meta.mes}</span>
                          <span
                            className={
                              meta.cumplimiento >= 100
                                ? "text-green-600 font-bold"
                                : "text-orange-600"
                            }
                          >
                            {meta.cumplimiento}%
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-1.5">
                          <div
                            className={`h-1.5 rounded-full ${
                              meta.cumplimiento >= 100
                                ? "bg-green-500"
                                : "bg-blue-500"
                            }`}
                            style={{
                              width: `${Math.min(meta.cumplimiento, 100)}%`,
                            }}
                          ></div>
                        </div>
                        <div className="flex justify-between text-[10px] text-gray-500">
                          <span>R: {meta.actual}</span>
                          <span>M: {meta.meta}</span>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>

            {/* TRANSACCIONES COMPACTAS */}
            <Card className="bg-white rounded border shadow-sm">
              <CardContent className="p-2">
                <div className="overflow-x-auto max-h-[200px] [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                  <div className="space-y-1">
                    {TRANSACCIONES_RECIENTES.map((transaccion) => (
                      <div
                        key={transaccion.id}
                        className="flex items-center justify-between p-1.5 border rounded hover:bg-gray-50 transition-colors text-xs"
                      >
                        <div className="flex items-center space-x-2 min-w-0 flex-1">
                          <div className="w-5 h-5 rounded-full flex items-center justify-center bg-blue-100 shrink-0">
                            <span className="text-xs font-semibold text-blue-600">
                              {transaccion.cliente.charAt(0)}
                            </span>
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-medium text-gray-900 truncate text-[11px]">
                              {transaccion.cliente}
                            </div>
                            <div className="text-gray-600 truncate text-[10px]">
                              {transaccion.producto}
                            </div>
                          </div>
                        </div>
                        <div className="text-right shrink-0 ml-1">
                          <div className="font-bold text-gray-900 text-[11px]">
                            {formatoDinero(transaccion.monto)}
                          </div>
                          <div
                            className={`text-[9px] px-1 mt-0.5 rounded ${
                              transaccion.estado === "completado"
                                ? "bg-green-100 text-green-700"
                                : "bg-yellow-100 text-yellow-700"
                            }`}
                          >
                            {transaccion.estado}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* COLUMNA DERECHA - 75% PARA GRÁFICO PRINCIPAL */}
          <div className="xl:col-span-3">
            <Card className="bg-white rounded border shadow-sm h-full">
              <CardContent className="p-2">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">📈</span>
                    <div>
                      <h3 className="text-sm font-bold text-gray-800">
                        Tendencia de Ventas
                      </h3>
                      <p className="text-xs text-gray-600">
                        Evolución mensual de ventas
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <div className="text-xs text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">
                      {filteredVentasData.length} meses
                    </div>
                  </div>
                </div>

                {/* GRÁFICO PRINCIPAL COMPACTO */}
                <div className="h-[220px]">
                  <LineChartComponent
                    data={filteredVentasData}
                    theme="general"
                  />
                </div>

                {/* INSIGHTS ADICIONALES */}
                {filteredVentasData.length > 0 && (
                  <div className="grid grid-cols-6 gap-1 mt-2">
                    <div className="text-center p-1 bg-blue-50 rounded border text-xs">
                      <div className="font-bold text-blue-700">
                        {
                          filteredVentasData.reduce((max, item) =>
                            item.ventas > max.ventas ? item : max
                          ).mes
                        }
                      </div>
                      <div className="text-blue-600">Mejor</div>
                    </div>
                    <div className="text-center p-1 bg-green-50 rounded border text-xs">
                      <div className="font-bold text-green-700">
                        {Math.max(...filteredVentasData.map((d) => d.ventas))}
                      </div>
                      <div className="text-green-600">Máx</div>
                    </div>
                    <div className="text-center p-1 bg-red-50 rounded border text-xs">
                      <div className="font-bold text-red-700">
                        {Math.min(...filteredVentasData.map((d) => d.ventas))}
                      </div>
                      <div className="text-red-600">Mín</div>
                    </div>
                    <div className="text-center p-1 bg-purple-50 rounded border text-xs">
                      <div className="font-bold text-purple-700">
                        {(
                          filteredVentasData.reduce(
                            (sum, item) => sum + item.ventas,
                            0
                          ) / filteredVentasData.length
                        ).toFixed(0)}
                      </div>
                      <div className="text-purple-600">Prom</div>
                    </div>
                    <div className="text-center p-1 bg-amber-50 rounded border text-xs">
                      <div className="font-bold text-amber-700">
                        {filteredVentasData.length > 1
                          ? (
                              ((filteredVentasData[
                                filteredVentasData.length - 1
                              ].ventas -
                                filteredVentasData[0].ventas) /
                                filteredVentasData[0].ventas) *
                              100
                            ).toFixed(1) + "%"
                          : "0%"}
                      </div>
                      <div className="text-amber-600">Var.</div>
                    </div>
                    <div className="text-center p-1 bg-indigo-50 rounded border text-xs">
                      <div className="font-bold text-indigo-700">
                        {Math.max(...filteredVentasData.map((d) => d.ventas)) -
                          Math.min(...filteredVentasData.map((d) => d.ventas))}
                      </div>
                      <div className="text-indigo-600">Rango</div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* FOOTER COMPACTO */}
        <div className="grid grid-cols-4 gap-1 text-xs text-gray-500 bg-white rounded p-1.5 border">
          <div className="text-center">Sistema Principal</div>
          <div className="text-center">99.8% precisión</div>
          <div className="text-center"> 2s latencia</div>
          <div className="text-center">v2.1.0</div>
        </div>
      </div>
    </div>
  );
};

export default TabGeneral;
