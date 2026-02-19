"use client";

import { useState } from "react";
import { AlertTriangle, ChevronDown, ChevronUp } from "lucide-react";
import type { AnomalyData } from "../lib/types";

interface Props {
  anomalies: AnomalyData[];
  dark: boolean;
}

function severityColor(totalImpact: number, totalExpected: number): string {
  if (totalExpected === 0) return "bg-yellow-500";
  const pct = (totalImpact / totalExpected) * 100;
  if (pct >= 50) return "bg-red-500";
  if (pct >= 20) return "bg-amber-500";
  return "bg-yellow-500";
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function AnomalyDetection({ anomalies, dark }: Props) {
  const [showAll, setShowAll] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const displayed = showAll ? anomalies : anomalies.slice(0, 10);

  return (
    <div
      className={`rounded-xl border p-6 ${
        dark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-200"
      }`}
    >
      <div className="flex items-center gap-2 mb-4">
        <AlertTriangle
          size={18}
          className={dark ? "text-amber-400" : "text-amber-600"}
        />
        <h3
          className={`text-sm font-semibold ${
            dark ? "text-white" : "text-slate-900"
          }`}
        >
          Anomaly Alerts
        </h3>
        <span
          className={`text-xs px-2 py-0.5 rounded-full font-medium ${
            anomalies.length > 0
              ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
              : "bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400"
          }`}
        >
          {anomalies.length}
        </span>
      </div>

      {anomalies.length === 0 ? (
        <div
          className={`text-sm py-8 text-center ${
            dark ? "text-slate-500" : "text-slate-400"
          }`}
        >
          <p className="font-medium">No anomalies detected</p>
          <p className="mt-1 text-xs">
            Anomalies require AWS Cost Anomaly Detection monitors to be configured.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {displayed.map((a) => {
            const isExpanded = expandedId === a.anomalyId;
            return (
              <div
                key={a.anomalyId}
                className={`rounded-lg border ${
                  dark ? "border-slate-700" : "border-slate-200"
                }`}
              >
                <button
                  onClick={() =>
                    setExpandedId(isExpanded ? null : a.anomalyId)
                  }
                  className={`w-full flex items-center gap-3 px-4 py-3 text-left text-xs transition-colors ${
                    dark ? "hover:bg-slate-700/50" : "hover:bg-slate-50"
                  }`}
                >
                  <span
                    className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${severityColor(
                      a.totalImpact,
                      a.totalExpectedSpend
                    )}`}
                  />
                  <span
                    className={`flex-1 truncate font-medium ${
                      dark ? "text-slate-200" : "text-slate-700"
                    }`}
                  >
                    {a.dimensionValue || "Unknown dimension"}
                  </span>
                  <span
                    className={`text-xs ${
                      dark ? "text-slate-500" : "text-slate-400"
                    }`}
                  >
                    {a.startDate}
                    {a.endDate && a.endDate !== a.startDate
                      ? ` — ${a.endDate}`
                      : ""}
                  </span>
                  <span className="text-red-500 dark:text-red-400 font-semibold whitespace-nowrap">
                    +{formatCurrency(a.totalImpact)} above expected
                  </span>
                  {isExpanded ? (
                    <ChevronUp size={14} className="text-slate-400" />
                  ) : (
                    <ChevronDown size={14} className="text-slate-400" />
                  )}
                </button>

                {isExpanded && (
                  <div
                    className={`px-4 pb-3 pt-1 border-t text-xs space-y-2 ${
                      dark ? "border-slate-700" : "border-slate-100"
                    }`}
                  >
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div>
                        <span
                          className={`block ${
                            dark ? "text-slate-500" : "text-slate-400"
                          }`}
                        >
                          Expected
                        </span>
                        <span
                          className={
                            dark ? "text-slate-200" : "text-slate-700"
                          }
                        >
                          {formatCurrency(a.totalExpectedSpend)}
                        </span>
                      </div>
                      <div>
                        <span
                          className={`block ${
                            dark ? "text-slate-500" : "text-slate-400"
                          }`}
                        >
                          Actual
                        </span>
                        <span
                          className={
                            dark ? "text-slate-200" : "text-slate-700"
                          }
                        >
                          {formatCurrency(a.totalActualSpend)}
                        </span>
                      </div>
                      <div>
                        <span
                          className={`block ${
                            dark ? "text-slate-500" : "text-slate-400"
                          }`}
                        >
                          Anomaly Score
                        </span>
                        <span
                          className={
                            dark ? "text-slate-200" : "text-slate-700"
                          }
                        >
                          {a.anomalyScore.toFixed(1)} / {a.maxScore.toFixed(1)}
                        </span>
                      </div>
                    </div>

                    {a.rootCauses.length > 0 && (
                      <div>
                        <span
                          className={`block mb-1 font-medium ${
                            dark ? "text-slate-400" : "text-slate-500"
                          }`}
                        >
                          Root Causes
                        </span>
                        <div className="space-y-1">
                          {a.rootCauses.map((rc, i) => (
                            <div
                              key={i}
                              className={`flex flex-wrap gap-2 ${
                                dark ? "text-slate-300" : "text-slate-600"
                              }`}
                            >
                              {rc.Service && (
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400">
                                  Service: {rc.Service}
                                </span>
                              )}
                              {rc.Region && (
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400">
                                  Region: {rc.Region}
                                </span>
                              )}
                              {rc.LinkedAccount && (
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-cyan-100 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-400">
                                  Account: {rc.LinkedAccount}
                                </span>
                              )}
                              {rc.UsageType && (
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                                  Usage: {rc.UsageType}
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {anomalies.length > 10 && (
            <button
              onClick={() => setShowAll(!showAll)}
              className={`text-xs font-medium px-3 py-2 rounded-lg transition-colors ${
                dark
                  ? "text-indigo-400 hover:bg-slate-700"
                  : "text-indigo-600 hover:bg-slate-50"
              }`}
            >
              {showAll
                ? "Show less"
                : `Show all ${anomalies.length} anomalies`}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
