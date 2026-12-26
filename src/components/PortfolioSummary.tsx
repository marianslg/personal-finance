"use client";

import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/ui/card";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { formatNumber, formatInteger } from "./OverviewTable/utils";

const COLORS = [
  "#f7931a", // Bitcoin orange
  "#627eea", // Ethereum blue
  "#26a17b", // Tether green
  "#2775ca", // USDC blue
  "#f5ac37", // DAI yellow
  "#16c784", // Green
  "#ea3943", // Red
  "#8b5cf6", // Purple
  "#06b6d4", // Cyan
  "#ec4899", // Pink
];

interface PortfolioEntry {
  id: number;
  code: string;
  total: number;
  totalUSD: number;
}

interface PortfolioSummaryProps {
  portfolioBreakdown: PortfolioEntry[];
  selectedDate: string | null;
}

export function PortfolioSummary({
  portfolioBreakdown,
  selectedDate,
}: PortfolioSummaryProps) {
  const pieData = portfolioBreakdown
    .map((item) => ({
      id: item.id,
      name: item.code,
      value: item.totalUSD,
      total: item.total,
    }))
    .sort((a, b) => b.value - a.value);

  const totalValue = pieData.reduce((sum, d) => sum + d.value, 0);

  if (!selectedDate || pieData.length === 0) {
    return (
      <Card className="w-full">
        <CardContent className="p-6">
          <p className="text-center text-muted-foreground">
            No hay snapshots para mostrar
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Análisis de Portfolio</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col lg:flex-row gap-8 items-center">
          {/* Gráfico de torta */}
          <div className="w-full lg:w-1/2 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                  label={({ name, percent }) =>
                    `${name} ${((percent ?? 0) * 100).toFixed(1)}%`
                  }
                  labelLine={false}
                >
                  {pieData.map((_entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number, name: string) => [
                    `$${formatInteger(value)}`,
                    name,
                  ]}
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Leyenda y detalles */}
          <div className="w-full lg:w-1/2">
            <div className="text-center lg:text-left mb-4">
              <p className="text-sm text-muted-foreground">Total del Portfolio</p>
              <p className="text-3xl font-bold font-mono">
                ${formatInteger(totalValue)}
              </p>
            </div>
            <div className="space-y-3">
              {pieData.map((entry, index) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{
                        backgroundColor: COLORS[index % COLORS.length],
                      }}
                    />
                    <span className="font-medium">{entry.name}</span>
                  </div>
                  <div className="text-right">
                    <p className="font-mono font-semibold">
                      ${formatInteger(entry.value)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatNumber(entry.total, 2, 8)} {entry.name}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
