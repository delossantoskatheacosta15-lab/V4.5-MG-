import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shadcn/components/ui/card";
import { Badge } from "@/shadcn/components/ui/badge";
import { sectionThemes } from "@/app/start/dashboard/constants";

const KpiCard = ({
  title,
  value,
  subtitle,
  trend,
  icon,
  theme = "general",
  compact = false,
}) => {
  const trendIcon = trend >= 0 ? "↗" : "↘";
  const currentTheme = sectionThemes[theme];

  if (compact) {
    return (
      <Card className="bg-white border shadow-sm hover:shadow-md transition-all duration-200">
        <CardContent className="p-2">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-1.5">
              <div className={`p-1 rounded ${currentTheme.light}`}>
                <span className={`text-xs ${currentTheme.accent}`}>{icon}</span>
              </div>
              <CardTitle className="text-xs font-medium text-gray-700">
                {title}
              </CardTitle>
            </div>
            {trend !== undefined && (
              <Badge
                variant={trend >= 0 ? "default" : "destructive"}
                className="text-[10px] h-4 px-1"
              >
                {trendIcon} {Math.abs(trend)}%
              </Badge>
            )}
          </div>
          <div className="text-base font-bold text-gray-900">{value}</div>
          <CardDescription className="text-[10px] text-gray-600 mt-0.5">
            {subtitle}
          </CardDescription>
        </CardContent>
      </Card>
    );
  }

  // Versión original (para compatibilidad)
  return (
    <Card
      className={`hover:shadow-sm transition-all duration-300 border-l-3 ${currentTheme.card}`}
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-gray-700">
          {title}
        </CardTitle>
        <div className={`p-2 rounded-lg ${currentTheme.light}`}>
          <span className={`text-lg ${currentTheme.accent}`}>{icon}</span>
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-xl font-bold text-gray-900">{value}</div>
        <div className="flex items-center gap-2 mt-1">
          <p className="text-xs text-gray-600">{subtitle}</p>
          {trend !== undefined && (
            <Badge
              variant={trend >= 0 ? "default" : "destructive"}
              className="text-xs h-5"
            >
              {trendIcon} {Math.abs(trend)}%
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default KpiCard;
