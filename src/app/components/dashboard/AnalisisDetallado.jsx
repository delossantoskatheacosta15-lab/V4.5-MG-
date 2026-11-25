import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shadcn/components/ui/card";
import { Badge } from "@/shadcn/components/ui/badge";
import { Button } from "@/shadcn/components/ui/button";

const AnalisisDetallado = ({ data, theme = "general" }) => {
  const ultimoMes = data[data.length - 1] || {};

  const metricas = [
    {
      label: "Crecimiento",
      value: `${ultimoMes.crecimiento || 0}%`,
      icon: "📈",
      color: "bg-green-50 border-green-200 text-green-700",
    },
    {
      label: "Ticket Prom.",
      value: `$${Math.round(ultimoMes.ingresos / ultimoMes.tickets) || 0}`,
      icon: "🎫",
      color: "bg-blue-50 border-blue-200 text-blue-700",
    },
    {
      label: "Clientes",
      value: `+${ultimoMes.clientes || 0}`,
      icon: "👥",
      color: "bg-purple-50 border-purple-200 text-purple-700",
    },
    {
      label: "Conversión",
      value: "23%",
      icon: "🔄",
      color: "bg-amber-50 border-amber-200 text-amber-700",
    },
  ];

  return (
    <Card className="bg-white rounded border shadow-sm">
      <CardContent className="p-2">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-semibold text-gray-800">
            Análisis Detallado
          </h3>
          <Badge
            variant="secondary"
            className="text-xs"
          >
            Nuevo
          </Badge>
        </div>

        <div className="grid grid-cols-2 gap-1 mb-2">
          {metricas.map((metrica, index) => (
            <div
              key={index}
              className={`text-center p-1.5 rounded border ${metrica.color}`}
            >
              <div className="text-[10px] mb-0.5">{metrica.icon}</div>
              <div className="font-bold text-[11px]">{metrica.value}</div>
              <div className="text-[10px] opacity-80">{metrica.label}</div>
            </div>
          ))}
        </div>

        <div className="space-y-1.5">
          <p className="text-xs text-gray-700 leading-tight">
            Crecimiento de {ultimoMes.crecimiento || 0}% supera la meta.
            Considera aumentar stock de productos más vendidos.
          </p>

          <div className="flex gap-1">
            <Button
              size="sm"
              className="text-xs h-6 flex-1"
            >
              Ver Insights
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="text-xs h-6"
            >
              Exportar
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default AnalisisDetallado;
