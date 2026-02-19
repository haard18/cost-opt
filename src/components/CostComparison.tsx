"use client";

import { useState } from "react";
import { GitCompare, ArrowUp, ArrowDown } from "lucide-react";
import type { CostComparisonData } from "../lib/types";

interface Props {
  data: CostComparisonData;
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

function formatDate(d: string): string {
  return new Date(d + "T00:00:00").toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
}

export function CostComparison({ data, dark }: Props) {
  const [showAll, setShowAll] = useState(false);

  if (data.unavailable) {
    return (
      <div
        className={`rounded-xl border p-6 ${
          dark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-200"
        }`}
      >
        <div className="flex items-center gap-2 mb-4">
          <GitCompare
            size={18}
            className={dark ? "text-violet-400" : "text-violet-600"}
          />
          <h3
            className={`text-sm font-semibold ${
              dark ? "text-white" : "text-slate-900"
            }`}
          >
            Cost Comparison
          </h3>
        </div>
        <p
          className={`text-sm text-center py-6 ${
            dark ? "text-slate-500" : "text-slate-400"
          }`}
        >
          Cost comparison not available for this account configuration.
        </p>
      </div>
    );
  }

  const { totals, drivers } = data;
  const isIncrease = totals.difference > 0;
  const displayed = showAll ? drivers : drivers.slice(0, 10);
  const maxAbsDiff = Math.max(
    ...drivers.map((d) => Math.abs(d.difference)),
    0.01
  );

  return (
    <div
      className={`rounded-xl border p-6 ${
        dark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-200"
      }`}
    >
      <div className="flex items-center gap-2 mb-4">
        <GitCompare
          size={18}
          className={dark ? "text-violet-400" : "text-violet-600"}
        />
        <h3
          className={`text-sm font-semibold ${
            dark ? "text-white" : "text-slate-900"
          }`}
        >
          Cost Comparison
        </h3>
      </div>

      {/* Summary row */}
      <div
        className={`rounded-lg px-4 py-3 mb-4 flex items-center justify-between flex-wrap gap-2 ${
          dark ? "bg-slate-700/50" : "bg-slate-50"
        }`}
      >
        <div className="flex items-center gap-3 text-sm">
          <div>
            <span
              className={`text-xs block ${
                dark ? "text-slate-500" : "text-slate-400"
              }`}
            >
              {formatDate(data.baselinePeriod.start)} — {formatDate(data.baselinePeriod.end)}
            </span>
            <span
              className={`font-medium ${
                dark ? "text-slate-200" : "text-slate-700"
              }`}
            >
              {formatCurrency(totals.baselineAmount)}
            </span>
          </div>
          <span className={dark ? "text-slate-600" : "text-slate-300"}>→</span>
          <div>
            <span
              className={`text-xs block ${
                dark ? "text-slate-500" : "text-slate-400"
              }`}
            >
              {formatDate(data.comparisonPeriod.start)} — {formatDate(data.comparisonPeriod.end)}
            </span>
            <span
              className={`font-medium ${
                dark ? "text-slate-200" : "text-slate-700"
              }`}
            >
              {formatCurrency(totals.comparisonAmount)}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          {isIncrease ? (
            <ArrowUp size={16} className="text-red-500" />
          ) : (
            <ArrowDown size={16} className="text-green-500" />
          )}
          <span
            className={`text-sm font-bold ${
              isIncrease
                ? "text-red-500 dark:text-red-400"
                : "text-green-600 dark:text-green-400"
            }`}
          >
            {isIncrease ? "+" : ""}
            {formatCurrency(totals.difference)}
          </span>
        </div>
      </div>

      {/* Drivers table */}
      {drivers.length === 0 ? (
        <p
          className={`text-sm text-center py-4 ${
            dark ? "text-slate-500" : "text-slate-400"
          }`}
        >
          No cost drivers found for this period.
        </p>
      ) : (
        <div className="space-y-1">
          {/* Header */}
          <div
            className={`grid grid-cols-[1fr_80px_80px_100px_1fr] gap-2 px-3 py-1.5 text-[10px] uppercase tracking-wider font-semibold ${
              dark ? "text-slate-500" : "text-slate-400"
            }`}
          >
            <span>Service</span>
            <span className="text-right">Baseline</span>
            <span className="text-right">Current</span>
            <span className="text-right">Diff</span>
            <span />
          </div>

          {displayed.map((d) => {
            const barWidth =
              maxAbsDiff > 0
                ? (Math.abs(d.difference) / maxAbsDiff) * 100
                : 0;
            const isUp = d.difference > 0;

            return (
              <div
                key={d.name}
                className={`grid grid-cols-[1fr_80px_80px_100px_1fr] gap-2 items-center px-3 py-2 rounded text-xs ${
                  dark ? "hover:bg-slate-700/50" : "hover:bg-slate-50"
                }`}
              >
                <span
                  className={`truncate font-medium ${
                    dark ? "text-slate-200" : "text-slate-700"
                  }`}
                >
                  {d.name}
                </span>
                <span
                  className={`text-right ${
                    dark ? "text-slate-400" : "text-slate-500"
                  }`}
                >
                  {formatCurrency(d.baselineAmount)}
                </span>
                <span
                  className={`text-right ${
                    dark ? "text-slate-300" : "text-slate-600"
                  }`}
                >
                  {formatCurrency(d.comparisonAmount)}
                </span>
                <span
                  className={`text-right font-medium ${
                    isUp
                      ? "text-red-500 dark:text-red-400"
                      : "text-green-600 dark:text-green-400"
                  }`}
                >
                  {isUp ? "+" : ""}
                  {formatCurrency(d.difference)}
                </span>
                <div className="flex items-center">
                  <div
                    className={`h-2 rounded-full ${
                      isUp
                        ? "bg-red-400 dark:bg-red-500"
                        : "bg-green-400 dark:bg-green-500"
                    }`}
                    style={{ width: `${barWidth}%` }}
                  />
                </div>
              </div>
            );
          })}

          {drivers.length > 10 && (
            <button
              onClick={() => setShowAll(!showAll)}
              className={`text-xs font-medium px-3 py-2 rounded-lg transition-colors ${
                dark
                  ? "text-indigo-400 hover:bg-slate-700"
                  : "text-indigo-600 hover:bg-slate-50"
              }`}
            >
              {showAll
                ? "Show top 10"
                : `Show all ${drivers.length} drivers`}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
