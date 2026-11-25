import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shadcn/components/ui/card";
import BarChartComponent from "./BarChartComponent";
import PieChartComponent from "./PieChartComponent";
import AnalisisDetallado from "./AnalisisDetallado";

const TabVentas = ({ filteredVentasData, CATEGORIAS_DATA, sectionThemes }) => {
  return (
    <div className="min-h-screen bg-slate-50 p-1">
      <div className="w-full space-y-1">
        {/* HEADER SUPER COMPACTO */}
        <div className="flex items-center justify-between bg-white rounded p-1.5 shadow-sm border">
          <div className="flex items-center gap-2">
            <div className="w-2 h-6 rounded bg-Linear-to-r from-emerald-500 to-green-500" />
            <h1 className="text-sm font-semibold text-gray-800">
              Dashboard de Ventas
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

        {/* LAYOUT PRINCIPAL COMPACTO - 25% IZQUIERDA / 75% DERECHA */}
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-1">
          {/* COLUMNA IZQUIERDA - 25% */}
          <div className="xl:col-span-1 space-y-1">
            {/* ANÁLISIS DETALLADO COMPACTO */}
            <AnalisisDetallado
              data={filteredVentasData}
              theme="ventas"
            />

            {/* GRÁFICO PIE COMPACTO */}
            <Card className="bg-white rounded border shadow-sm">
              <CardContent className="p-2">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-xs font-semibold text-gray-800">
                    Distribución Categorías
                  </h3>
                </div>
                <div className="h-[180px]">
                  <PieChartComponent
                    data={CATEGORIAS_DATA}
                    theme="ventas"
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* COLUMNA DERECHA - 75% */}
          <div className="xl:col-span-3 space-y-1">
            {/* GRÁFICO PRINCIPAL COMPACTO */}
            <Card className="bg-white rounded border shadow-sm">
              <CardContent className="p-2">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">📊</span>
                    <div>
                      <h3 className="text-sm font-bold text-gray-800">
                        Tendencia de Ventas
                      </h3>
                      <p className="text-xs text-gray-600">
                        Comparativa mensual - Últimos{" "}
                        {filteredVentasData.length} meses
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <div className="text-xs text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">
                      {filteredVentasData.length} puntos
                    </div>
                  </div>
                </div>

                <div className="h-[220px]">
                  <BarChartComponent
                    data={filteredVentasData}
                    theme="ventas"
                  />
                </div>

                {/* INSIGHTS DE VENTAS */}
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
                      <div className="text-blue-600">Mejor mes</div>
                    </div>
                    <div className="text-center p-1 bg-green-50 rounded border text-xs">
                      <div className="font-bold text-green-700">
                        {filteredVentasData[filteredVentasData.length - 1]
                          ?.crecimiento || 0}
                        %
                      </div>
                      <div className="text-green-600">Crecim.</div>
                    </div>
                    <div className="text-center p-1 bg-purple-50 rounded border text-xs">
                      <div className="font-bold text-purple-700">
                        $
                        {(
                          filteredVentasData.reduce(
                            (sum, item) => sum + (item?.ingresos || 0),
                            0
                          ) / 1000
                        ).toFixed(0)}
                        K
                      </div>
                      <div className="text-purple-600">Ingresos</div>
                    </div>
                    <div className="text-center p-1 bg-amber-50 rounded border text-xs">
                      <div className="font-bold text-amber-700">
                        {Math.round(
                          filteredVentasData[filteredVentasData.length - 1]
                            ?.ingresos /
                            filteredVentasData[filteredVentasData.length - 1]
                              ?.tickets || 0
                        )}
                      </div>
                      <div className="text-amber-600">Ticket</div>
                    </div>
                    <div className="text-center p-1 bg-red-50 rounded border text-xs">
                      <div className="font-bold text-red-700">
                        {filteredVentasData[filteredVentasData.length - 1]
                          ?.clientes || 0}
                      </div>
                      <div className="text-red-600">Clientes</div>
                    </div>
                    <div className="text-center p-1 bg-indigo-50 rounded border text-xs">
                      <div className="font-bold text-indigo-700">23%</div>
                      <div className="text-indigo-600">Eficiencia</div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* MÉTRICAS CLAVE COMPACTAS */}
            <Card className="bg-white rounded border shadow-sm">
              <CardContent className="p-2">
                <div className="grid grid-cols-4 gap-1">
                  <div className="text-center p-1.5 bg-green-50 rounded border">
                    <div className="text-sm font-bold text-green-700">
                      +
                      {filteredVentasData[filteredVentasData.length - 1]
                        ?.crecimiento || 0}
                      %
                    </div>
                    <div className="text-xs text-green-600">Crecimiento</div>
                  </div>
                  <div className="text-center p-1.5 bg-blue-50 rounded border">
                    <div className="text-sm font-bold text-blue-700">
                      $
                      {Math.round(
                        filteredVentasData[filteredVentasData.length - 1]
                          ?.ingresos /
                          filteredVentasData[filteredVentasData.length - 1]
                            ?.tickets || 0
                      )}
                    </div>
                    <div className="text-xs text-blue-600">Ticket Prom.</div>
                  </div>
                  <div className="text-center p-1.5 bg-purple-50 rounded border">
                    <div className="text-sm font-bold text-purple-700">23%</div>
                    <div className="text-xs text-purple-600">Eficiencia</div>
                  </div>
                  <div className="text-center p-1.5 bg-orange-50 rounded border">
                    <div className="text-sm font-bold text-orange-700">
                      +
                      {filteredVentasData[filteredVentasData.length - 1]
                        ?.clientes || 0}
                    </div>
                    <div className="text-xs text-orange-600">
                      Nuevos Clientes
                    </div>
                  </div>
                </div>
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

export default TabVentas;
