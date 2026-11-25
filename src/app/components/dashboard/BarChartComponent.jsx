"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const BarChartComponent = ({ data, theme = "general", dataKey = "ventas" }) => {
  const fillColor =
    theme === "general"
      ? "#3b82f6"
      : theme === "ventas"
      ? "#10b981"
      : "#ec4899";

  return (
    <ResponsiveContainer
      width="100%"
      height="100%"
    >
      <BarChart
        data={data}
        margin={{ top: 5, right: 5, left: 0, bottom: 5 }}
      >
        <CartesianGrid
          strokeDasharray="2 2"
          stroke="#f1f5f9"
        />
        <XAxis
          dataKey="mes"
          fontSize={10}
          stroke="#64748b"
          tickLine={false}
        />
        <YAxis
          fontSize={10}
          stroke="#64748b"
          tickLine={false}
          width={35}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "white",
            border: "1px solid #e2e8f0",
            borderRadius: "6px",
            fontSize: "11px",
            padding: "6px 8px",
          }}
        />
        <Bar
          dataKey={dataKey}
          fill={fillColor}
          radius={[2, 2, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default BarChartComponent;
