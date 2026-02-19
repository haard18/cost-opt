"use client";

import { Shield } from "lucide-react";
import type { SPCoverageData, RICoverageData } from "../lib/types";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface Props {
  spData: SPCoverageData | null;
  riData: RICoverageData | null;
  dark: boolean;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function CoverageGauge({
  percentage,
  dark,
}: {
  percentage: number;
  dark: boolean;
}) {
  const color =
    percentage >= 80
      ? "text-green-500"
      : percentage >= 50
      ? "text-amber-500"
      : "text-red-500";
  const ringColor =
    percentage >= 80
      ? "stroke-green-500"
      : percentage >= 50
      ? "stroke-amber-500"
      : "stroke-red-500";
  const circumference = 2 * Math.PI * 36;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative w-24 h-24 mx-auto">
      <svg viewBox="0 0 80 80" className="w-full h-full -rotate-90">
        <circle
          cx="40"
          cy="40"
          r="36"
          fill="none"
          className={dark ? "stroke-slate-700" : "stroke-slate-200"}
          strokeWidth="6"
        />
        <circle
          cx="40"
          cy="40"
          r="36"
          fill="none"
          className={ringColor}
          strokeWidth="6"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className={`text-lg font-bold ${color}`}>
          {percentage.toFixed(0)}%
        </span>
      </div>
    </div>
  );
}

function SPCard({
  data,
  dark,
}: {
  data: SPCoverageData | null;
  dark: boolean;
}) {
  if (!data) {
    return (
      <div
        className={`rounded-xl border p-6 ${
          dark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-200"
        }`}
      >
        <div className="flex items-center gap-2 mb-4">
          <Shield
            size={16}
            className={dark ? "text-emerald-400" : "text-emerald-600"}
          />
          <h3
            className={`text-sm font-semibold ${
              dark ? "text-white" : "text-slate-900"
            }`}
          >
            Savings Plans Coverage
          </h3>
        </div>
        <p
          className={`text-sm text-center py-6 ${
            dark ? "text-slate-500" : "text-slate-400"
          }`}
        >
          No Savings Plans coverage data available
        </p>
      </div>
    );
  }

  const chartData = data.periods.map((p) => ({
    name: p.start.slice(5),
    coverage: p.coveragePercentage,
    covered: p.spendCovered,
    onDemand: p.onDemandCost,
  }));

  return (
    <div
      className={`rounded-xl border p-6 ${
        dark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-200"
      }`}
    >
      <div className="flex items-center gap-2 mb-4">
        <Shield
          size={16}
          className={dark ? "text-emerald-400" : "text-emerald-600"}
        />
        <h3
          className={`text-sm font-semibold ${
            dark ? "text-white" : "text-slate-900"
          }`}
        >
          Savings Plans Coverage
        </h3>
      </div>

      <CoverageGauge percentage={data.averageCoverage} dark={dark} />

      {chartData.length > 1 && (
        <div className="mt-4 h-24">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="spFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="name" hide />
              <YAxis hide domain={[0, 100]} />
              <Tooltip
                contentStyle={{
                  backgroundColor: dark ? "#1e293b" : "#fff",
                  border: `1px solid ${dark ? "#334155" : "#e2e8f0"}`,
                  borderRadius: "8px",
                  fontSize: "11px",
                }}
                formatter={(value: number | undefined) => [`${(value ?? 0).toFixed(1)}%`, "Coverage"]}
              />
              <Area
                type="monotone"
                dataKey="coverage"
                stroke="#10b981"
                fill="url(#spFill)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
        <div>
          <span className={dark ? "text-slate-500" : "text-slate-400"}>
            Covered Spend
          </span>
          <p
            className={`font-medium ${
              dark ? "text-slate-200" : "text-slate-700"
            }`}
          >
            {formatCurrency(
              data.periods.reduce((s, p) => s + p.spendCovered, 0)
            )}
          </p>
        </div>
        <div>
          <span className={dark ? "text-slate-500" : "text-slate-400"}>
            On-Demand Cost
          </span>
          <p
            className={`font-medium ${
              dark ? "text-slate-200" : "text-slate-700"
            }`}
          >
            {formatCurrency(
              data.periods.reduce((s, p) => s + p.onDemandCost, 0)
            )}
          </p>
        </div>
      </div>
    </div>
  );
}

function RICard({
  data,
  dark,
}: {
  data: RICoverageData | null;
  dark: boolean;
}) {
  if (!data) {
    return (
      <div
        className={`rounded-xl border p-6 ${
          dark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-200"
        }`}
      >
        <div className="flex items-center gap-2 mb-4">
          <Shield
            size={16}
            className={dark ? "text-blue-400" : "text-blue-600"}
          />
          <h3
            className={`text-sm font-semibold ${
              dark ? "text-white" : "text-slate-900"
            }`}
          >
            Reserved Instance Coverage
          </h3>
        </div>
        <p
          className={`text-sm text-center py-6 ${
            dark ? "text-slate-500" : "text-slate-400"
          }`}
        >
          No Reserved Instance coverage data available
        </p>
      </div>
    );
  }

  const chartData = data.periods.map((p) => ({
    name: p.start.slice(5),
    coverage: p.coveragePercentage,
    reserved: p.reservedHours,
    onDemand: p.onDemandHours,
  }));

  return (
    <div
      className={`rounded-xl border p-6 ${
        dark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-200"
      }`}
    >
      <div className="flex items-center gap-2 mb-4">
        <Shield
          size={16}
          className={dark ? "text-blue-400" : "text-blue-600"}
        />
        <h3
          className={`text-sm font-semibold ${
            dark ? "text-white" : "text-slate-900"
          }`}
        >
          Reserved Instance Coverage
        </h3>
      </div>

      <CoverageGauge percentage={data.averageCoverage} dark={dark} />

      {chartData.length > 1 && (
        <div className="mt-4 h-24">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="riFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="name" hide />
              <YAxis hide domain={[0, 100]} />
              <Tooltip
                contentStyle={{
                  backgroundColor: dark ? "#1e293b" : "#fff",
                  border: `1px solid ${dark ? "#334155" : "#e2e8f0"}`,
                  borderRadius: "8px",
                  fontSize: "11px",
                }}
                formatter={(value: number | undefined) => [`${(value ?? 0).toFixed(1)}%`, "Coverage"]}
              />
              <Area
                type="monotone"
                dataKey="coverage"
                stroke="#3b82f6"
                fill="url(#riFill)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
        <div>
          <span className={dark ? "text-slate-500" : "text-slate-400"}>
            Reserved Hours
          </span>
          <p
            className={`font-medium ${
              dark ? "text-slate-200" : "text-slate-700"
            }`}
          >
            {data.periods
              .reduce((s, p) => s + p.reservedHours, 0)
              .toLocaleString()}{" "}
            hrs
          </p>
        </div>
        <div>
          <span className={dark ? "text-slate-500" : "text-slate-400"}>
            On-Demand Hours
          </span>
          <p
            className={`font-medium ${
              dark ? "text-slate-200" : "text-slate-700"
            }`}
          >
            {data.periods
              .reduce((s, p) => s + p.onDemandHours, 0)
              .toLocaleString()}{" "}
            hrs
          </p>
        </div>
      </div>
    </div>
  );
}

export function CoverageCards({ spData, riData, dark }: Props) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <SPCard data={spData} dark={dark} />
      <RICard data={riData} dark={dark} />
    </div>
  );
}
