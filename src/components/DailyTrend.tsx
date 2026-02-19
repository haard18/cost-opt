"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { DerivedCostData } from "../lib/types";
import { formatCurrency } from "../lib/utils";

interface Props {
  data: DerivedCostData;
  dark: boolean;
}

interface TooltipProps {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
  unit: string;
  dark: boolean;
}

function TrendTooltip({ active, payload, label, unit, dark }: TooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div
      className={`rounded-lg px-4 py-3 shadow-xl text-sm border ${
        dark
          ? "bg-slate-800 border-slate-700 text-slate-100"
          : "bg-white border-slate-200 text-slate-800"
      }`}
    >
      <p className="font-semibold mb-1">{label}</p>
      <p className="text-indigo-400">{formatCurrency(payload[0].value, unit)}</p>
    </div>
  );
}

export function DailyTrend({ data, dark }: Props) {
  const axisColor = dark ? "#64748b" : "#94a3b8";
  const gridColor = dark ? "#1e293b" : "#f1f5f9";
  const gradientId = "dailyTrendGradient";

  return (
    <div
      className={`rounded-xl border p-6 h-full ${
        dark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-200"
      }`}
    >
      <p className={`text-sm font-semibold mb-4 ${dark ? "text-slate-300" : "text-slate-600"}`}>
        Daily Spend Trend
      </p>

      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={data.periods} margin={{ top: 8, right: 16, left: 8, bottom: 8 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366f1" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#6366f1" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: axisColor, fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            interval="preserveStartEnd"
          />
          <YAxis
            tickFormatter={(v) =>
              new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: data.unit,
                notation: "compact",
                maximumFractionDigits: 1,
              }).format(v)
            }
            tick={{ fill: axisColor, fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            width={72}
          />
          <Tooltip content={<TrendTooltip unit={data.unit} dark={dark} />} />
          <Area
            type="monotone"
            dataKey="cost"
            stroke="#6366f1"
            strokeWidth={2}
            fill={`url(#${gradientId})`}
            dot={{ fill: "#6366f1", r: 2, strokeWidth: 0 }}
            activeDot={{ r: 5, fill: "#6366f1" }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
