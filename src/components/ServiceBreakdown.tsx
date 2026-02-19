"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import type { ServiceCostData } from "../lib/types";
import { formatCurrency } from "../lib/utils";

interface Props {
  data: ServiceCostData;
  unit: string;
  dark: boolean;
}

const COLORS = ["#6366f1", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#64748b"];

interface PieTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: { name: string; cost: number } }>;
  unit: string;
  dark: boolean;
}

function PieTooltip({ active, payload, unit, dark }: PieTooltipProps) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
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
    </div>
  );
}

export function ServiceBreakdown({ data, unit, dark }: Props) {
  return (
    <div
      className={`rounded-xl border p-6 h-full ${
        dark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-200"
      }`}
    >
      <p className={`text-sm font-semibold mb-4 ${dark ? "text-slate-300" : "text-slate-600"}`}>
        Cost by Service
      </p>

      <div className="flex flex-col items-center">
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie
              data={data.services}
              dataKey="cost"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={85}
              paddingAngle={2}
              strokeWidth={0}
            >
              {data.services.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<PieTooltip unit={unit} dark={dark} />} />
          </PieChart>
        </ResponsiveContainer>

        <div className="w-full mt-4 space-y-2">
          {data.services.map((service, i) => {
            const pct = data.total > 0 ? (service.cost / data.total) * 100 : 0;
            return (
              <div key={service.name} className="flex items-center gap-3 text-sm">
                <span
                  className="w-3 h-3 rounded-sm flex-shrink-0"
                  style={{ backgroundColor: COLORS[i % COLORS.length] }}
                />
                <span className={`flex-1 truncate ${dark ? "text-slate-300" : "text-slate-700"}`}>
                  {service.name}
                </span>
                <div className="w-24 flex-shrink-0">
                  <div className={`h-2 rounded-full ${dark ? "bg-slate-700" : "bg-slate-100"}`}>
                    <div
                      className="h-2 rounded-full transition-all duration-500"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: COLORS[i % COLORS.length],
                      }}
                    />
                  </div>
                </div>
                <span className={`text-xs tabular-nums font-medium w-20 text-right ${dark ? "text-slate-400" : "text-slate-500"}`}>
                  {formatCurrency(service.cost, unit)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
