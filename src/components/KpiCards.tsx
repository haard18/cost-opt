"use client";

import { TrendingUp, TrendingDown, Calendar, Activity, DollarSign } from "lucide-react";
import type { KpiData, ForecastData } from "../lib/types";
import { formatCurrency } from "../lib/utils";

interface Props {
  kpis: KpiData;
  forecast: ForecastData | null;
  unit: string;
  dark: boolean;
}

interface CardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub?: string;
  trend?: "up" | "down" | null;
  dark: boolean;
}

function Card({ icon, label, value, sub, trend, dark }: CardProps) {
  return (
    <div
      className={`rounded-xl border p-5 flex flex-col gap-2 transition-all hover:shadow-md ${
        dark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-200"
      }`}
    >
      <div className="flex items-center justify-between">
        <span className={`text-xs font-medium uppercase tracking-wider ${dark ? "text-slate-400" : "text-slate-500"}`}>
          {label}
        </span>
        <span className={dark ? "text-slate-500" : "text-slate-400"}>{icon}</span>
      </div>
      <div className="flex items-end gap-2">
        <span className={`text-xl font-bold tabular-nums ${dark ? "text-white" : "text-slate-900"}`}>
          {value}
        </span>
        {trend && (
          <span className={`flex items-center gap-0.5 text-xs font-semibold ${
            trend === "up" ? "text-red-500" : "text-emerald-500"
          }`}>
            {trend === "up" ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
          </span>
        )}
      </div>
      {sub && (
        <span className={`text-xs ${dark ? "text-slate-500" : "text-slate-400"}`}>
          {sub}
        </span>
      )}
    </div>
  );
}

export function KpiCards({ kpis, forecast, unit, dark }: Props) {
  const momTrend = kpis.momChange !== null
    ? kpis.momChange > 0 ? "up" as const : kpis.momChange < 0 ? "down" as const : null
    : null;

  const momValue = kpis.momChange !== null
    ? `${kpis.momChange > 0 ? "+" : ""}${kpis.momChange.toFixed(1)}%`
    : "N/A";

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <Card
        icon={<Activity size={16} />}
        label="Avg Daily Cost"
        value={formatCurrency(kpis.avgDailyCost, unit)}
        sub="Per day in range"
        dark={dark}
      />
      <Card
        icon={momTrend === "up" ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
        label="Period Change"
        value={momValue}
        trend={momTrend}
        sub="vs. previous period"
        dark={dark}
      />
      <Card
        icon={<Calendar size={16} />}
        label="Peak Period"
        value={formatCurrency(kpis.peakPeriodCost, unit)}
        sub={kpis.peakPeriodLabel}
        dark={dark}
      />
      <Card
        icon={<DollarSign size={16} />}
        label="Month Forecast"
        value={forecast ? formatCurrency(forecast.forecastedTotal, unit) : "N/A"}
        sub={forecast ? "Projected this month" : "Unavailable"}
        dark={dark}
      />
    </div>
  );
}
