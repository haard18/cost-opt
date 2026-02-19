"use client";

import {
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Line,
  ComposedChart,
  Cell,
} from "recharts";
import type { DerivedCostData } from "../lib/types";
import { formatCurrency } from "../lib/utils";

interface Props {
  data: DerivedCostData;
  dark: boolean;
}

const GAUGE_SIZE = 260;
const GAUGE_STROKE = 22;
const RADIUS = (GAUGE_SIZE - GAUGE_STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function GaugeChart({ data, dark }: Props) {
  const ratio = data.maxCost > 0 ? data.totalCost / (data.maxCost * 1.5) : 0;
  const filled = Math.min(ratio, 1) * CIRCUMFERENCE;
  const gap = CIRCUMFERENCE - filled;

  const trackColor = dark ? "#334155" : "#e2e8f0";
  const fillColor = "#6366f1";

  return (
    <div className="flex flex-col items-center justify-center h-full py-6 gap-4">
      <svg width={GAUGE_SIZE} height={GAUGE_SIZE} className="overflow-visible">
        <circle
          cx={GAUGE_SIZE / 2}
          cy={GAUGE_SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke={trackColor}
          strokeWidth={GAUGE_STROKE}
        />
        <circle
          cx={GAUGE_SIZE / 2}
          cy={GAUGE_SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke={fillColor}
          strokeWidth={GAUGE_STROKE}
          strokeDasharray={`${filled} ${gap}`}
          strokeLinecap="round"
          transform={`rotate(-90 ${GAUGE_SIZE / 2} ${GAUGE_SIZE / 2})`}
          style={{ transition: "stroke-dasharray 1s ease-out" }}
        />
        <text
          x={GAUGE_SIZE / 2}
          y={GAUGE_SIZE / 2 - 8}
          textAnchor="middle"
          dominantBaseline="middle"
          style={{ fontSize: 22, fontWeight: 700, fill: dark ? "#f1f5f9" : "#1e293b" }}
        >
          {formatCurrency(data.totalCost, data.unit)}
        </text>
        <text
          x={GAUGE_SIZE / 2}
          y={GAUGE_SIZE / 2 + 22}
          textAnchor="middle"
          dominantBaseline="middle"
          style={{ fontSize: 12, fill: dark ? "#94a3b8" : "#64748b" }}
        >
          {data.unit}
        </text>
      </svg>
      <p className="text-xs text-slate-400 dark:text-slate-500">
        Arc fill relative to 1.5x period cost
      </p>
    </div>
  );
}

interface TooltipProps {
  active?: boolean;
  payload?: Array<{ value: number; name: string }>;
  label?: string;
  unit: string;
  dark: boolean;
}

function CustomTooltip({ active, payload, label, unit, dark }: TooltipProps) {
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
      {payload.map((p, i) => (
        <p key={i} className="text-indigo-400">
          {formatCurrency(p.value, unit)}
        </p>
      ))}
    </div>
  );
}

function BarChartView({ data, dark }: Props) {
  const axisColor = dark ? "#64748b" : "#94a3b8";
  const gridColor = dark ? "#1e293b" : "#f1f5f9";
  const showLine = data.periods.length >= 3;

  return (
    <ResponsiveContainer width="100%" height={300}>
      <ComposedChart data={data.periods} margin={{ top: 8, right: 16, left: 8, bottom: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
        <XAxis
          dataKey="label"
          tick={{ fill: axisColor, fontSize: 12 }}
          axisLine={false}
          tickLine={false}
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
        <Tooltip content={<CustomTooltip unit={data.unit} dark={dark} />} />
        <Bar dataKey="cost" fill="#6366f1" radius={[6, 6, 0, 0]} maxBarSize={64}>
          {data.periods.map((_, i) => (
            <Cell
              key={i}
              fill="#6366f1"
              className="hover:fill-indigo-400 transition-colors"
            />
          ))}
        </Bar>
        {showLine && (
          <Line
            type="monotone"
            dataKey="cost"
            stroke="#10b981"
            strokeWidth={2}
            dot={{ fill: "#10b981", r: 4 }}
            activeDot={{ r: 6 }}
          />
        )}
      </ComposedChart>
    </ResponsiveContainer>
  );
}

export function CostChart({ data, dark }: Props) {
  const isSingle = data.periodCount === 1;

  return (
    <div
      className={`rounded-xl border p-6 h-full ${
        dark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-200"
      }`}
    >
      <p
        className={`text-sm font-semibold mb-4 ${
          dark ? "text-slate-300" : "text-slate-600"
        }`}
      >
        {isSingle ? "Cost Overview" : "Cost by Period"}
      </p>
      {isSingle ? (
        <GaugeChart data={data} dark={dark} />
      ) : (
        <BarChartView data={data} dark={dark} />
      )}
    </div>
  );
}
