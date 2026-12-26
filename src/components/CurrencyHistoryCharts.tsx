"use client";

import React, { useMemo } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/ui/card";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { Snapshot, Currency } from "./OverviewTable/types";
import { formatNumber } from "./OverviewTable/utils";

const COLORS = [
  "#f7931a",
  "#627eea",
  "#26a17b",
  "#2775ca",
  "#f5ac37",
  "#16c784",
  "#ea3943",
  "#8b5cf6",
  "#06b6d4",
  "#ec4899",
];

const formatDateShort = (date: string): string => {
  const d = new Date(date);
  return d.toLocaleDateString("es-ES", { day: "2-digit", month: "short" });
};

interface CurrencyHistoryChartsProps {
  snapshots: Snapshot[];
  currencies: Currency[];
}

export function CurrencyHistoryCharts({
  snapshots,
  currencies,
}: CurrencyHistoryChartsProps) {
  const visibleCurrencies = currencies.filter((c) => c.snapshotVisible);

  const lineData = useMemo(() => {
    const dates = [
      ...new Set(snapshots.map((s) => s.snapshotDate.split("T")[0])),
    ].sort();

    const dataByDate: Record<string, Record<number, number>> = {};

    dates.forEach((date) => {
      dataByDate[date] = {};
      const dateSnapshots = snapshots.filter(
        (s) => s.snapshotDate.split("T")[0] === date,
      );

      dateSnapshots.forEach((s) => {
        const qty = parseFloat(s.quantity) || 0;
        if (!dataByDate[date][s.currencyId]) {
          dataByDate[date][s.currencyId] = 0;
        }
        dataByDate[date][s.currencyId] += qty;
      });
    });

    return dates.map((date) => ({
      date,
      dateFormatted: formatDateShort(date),
      ...dataByDate[date],
    }));
  }, [snapshots]);

  const getYDomain = (currencyId: number): [number, number] => {
    const values = lineData
      .map((d) => (d as Record<string, unknown>)[currencyId] as number || 0)
      .filter((v) => v > 0);
    if (values.length === 0) return [0, 1];
    const min = Math.min(...values);
    const max = Math.max(...values);
    const margin = (max - min) * 0.05 || max * 0.05;
    return [Math.max(0, min - margin), max + margin];
  };

  if (snapshots.length === 0 || visibleCurrencies.length === 0) {
    return null;
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Histórico por Moneda</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {visibleCurrencies.map((currency, idx) => {
            const hasData = lineData.some(
              (d) =>
                ((d as Record<string, unknown>)[currency.id] as number || 0) > 0,
            );
            if (!hasData) return null;

            return (
              <div key={currency.id}>
                <h4 className="text-sm font-semibold mb-2">{currency.code}</h4>
                <div className="h-52">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={lineData} margin={{ left: 10, right: 30 }}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="hsl(var(--border))"
                      />
                      <XAxis
                        dataKey="dateFormatted"
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={11}
                        padding={{ left: 10, right: 10 }}
                      />
                      <YAxis
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={11}
                        tickFormatter={(value) => formatNumber(value, 2, 4)}
                        domain={getYDomain(currency.id)}
                      />
                      <Tooltip
                        formatter={(value: number) => [
                          formatNumber(value, 2, 8),
                          currency.code,
                        ]}
                        labelFormatter={(label) => `Fecha: ${label}`}
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px",
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey={currency.id}
                        name={currency.code}
                        stroke={COLORS[idx % COLORS.length]}
                        strokeWidth={2}
                        dot={{ fill: COLORS[idx % COLORS.length] }}
                        activeDot={{ r: 5 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
