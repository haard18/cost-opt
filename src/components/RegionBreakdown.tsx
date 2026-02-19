"use client";

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import type { RegionCostData } from "../lib/types";
import { formatCurrency } from "../lib/utils";

interface Props {
  data: RegionCostData;
  unit: string;
  dark: boolean;
}

const REGION_COLORS = [
  "#6366f1", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6",
  "#ec4899", "#14b8a6", "#f97316", "#64748b", "#06b6d4",
];

interface RegionTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: { name: string; cost: number } }>;
  unit: string;
  total: number;
  dark: boolean;
}

function RegionTooltip({ active, payload, unit, total, dark }: RegionTooltipProps) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  const pct = total > 0 ? ((item.cost / total) * 100).toFixed(1) : "0";
  return (
    <div
      className={`rounded-lg px-3 py-2 shadow-xl text-sm border ${
        dark
          ? "bg-slate-800 border-slate-700 text-slate-100"
          : "bg-white border-slate-200 text-slate-800"
      }`}
    >
      <p className="font-semibold">{item.name}</p>
      <p className="text-indigo-400">{formatCurrency(item.cost, unit)}</p>
      <p className={`text-xs ${dark ? "text-slate-400" : "text-slate-500"}`}>{pct}% of total</p>
    </div>
  );
}

export function RegionBreakdown({ data, unit, dark }: Props) {
  const axisColor = dark ? "#64748b" : "#94a3b8";

  return (
    <div
      className={`rounded-xl border p-6 h-full ${
        dark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-200"
      }`}
    >
      <p className={`text-sm font-semibold mb-4 ${dark ? "text-slate-300" : "text-slate-600"}`}>
        Cost by Region
      </p>

      <ResponsiveContainer width="100%" height={Math.max(200, data.regions.length * 36 + 40)}>
        <BarChart
          data={data.regions}
          layout="vertical"
          margin={{ top: 4, right: 16, left: 4, bottom: 4 }}
        >
          <XAxis
            type="number"
            tickFormatter={(v) => formatCurrency(v, unit)}
            tick={{ fill: axisColor, fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="name"
            width={120}
            tick={{ fill: axisColor, fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<RegionTooltip unit={unit} total={data.total} dark={dark} />} />
          <Bar dataKey="cost" radius={[0, 4, 4, 0]} maxBarSize={24}>
            {data.regions.map((_, i) => (
              <Cell key={i} fill={REGION_COLORS[i % REGION_COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
