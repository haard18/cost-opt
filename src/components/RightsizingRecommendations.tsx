"use client";

import { useState } from "react";
import { Cpu, ChevronDown, ChevronUp } from "lucide-react";
import type { RightsizingData, RightsizingRecommendation } from "../lib/types";

interface Props {
  data: RightsizingData;
  dark: boolean;
}

function formatCurrency(amount: string | number): string {
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}

function UtilizationBar({
  label,
  value,
  dark,
}: {
  label: string;
  value: string;
  dark: boolean;
}) {
  const pct = parseFloat(value);
  const color =
    pct > 80
      ? "bg-green-500"
      : pct > 40
      ? "bg-amber-500"
      : "bg-red-500";

  return (
    <div className="flex items-center gap-2 text-xs">
      <span
        className={`w-12 flex-shrink-0 ${
          dark ? "text-slate-400" : "text-slate-500"
        }`}
      >
        {label}
      </span>
      <div
        className={`flex-1 h-2 rounded-full overflow-hidden ${
          dark ? "bg-slate-700" : "bg-slate-200"
        }`}
      >
        <div
          className={`h-full rounded-full ${color}`}
          style={{ width: `${Math.min(pct, 100)}%` }}
        />
      </div>
      <span
        className={`w-10 text-right ${
          dark ? "text-slate-300" : "text-slate-600"
        }`}
      >
        {pct.toFixed(0)}%
      </span>
    </div>
  );
}

function RecommendationRow({
  rec,
  dark,
}: {
  rec: RightsizingRecommendation;
  dark: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const curr = rec.currentInstance;
  const isTerminate = rec.rightsizingType === "TERMINATE";

  return (
    <div
      className={`rounded-lg border ${
        dark ? "border-slate-700" : "border-slate-200"
      }`}
    >
      <button
        onClick={() => setExpanded(!expanded)}
        className={`w-full flex items-center gap-3 px-4 py-3 text-left text-xs transition-colors ${
          dark ? "hover:bg-slate-700/50" : "hover:bg-slate-50"
        }`}
      >
        <span
          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
            isTerminate
              ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
              : "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400"
          }`}
        >
          {rec.rightsizingType}
        </span>
        <span
          className={`font-medium ${
            dark ? "text-slate-200" : "text-slate-700"
          }`}
        >
          {curr.instanceType}
        </span>
        <span className={dark ? "text-slate-500" : "text-slate-400"}>
          {curr.region}
        </span>
        <span className={dark ? "text-slate-500" : "text-slate-400"}>
          {curr.platform}
        </span>
        <span
          className={`ml-auto font-medium ${
            dark ? "text-slate-300" : "text-slate-600"
          }`}
        >
          {formatCurrency(curr.monthlyCost)}/mo
        </span>
        <span className="text-green-600 dark:text-green-400 font-semibold whitespace-nowrap">
          Save {formatCurrency(rec.estimatedMonthlySavings)}/mo
        </span>
        {expanded ? (
          <ChevronUp size={14} className="text-slate-400" />
        ) : (
          <ChevronDown size={14} className="text-slate-400" />
        )}
      </button>

      {expanded && (
        <div
          className={`px-4 pb-4 pt-2 border-t text-xs space-y-3 ${
            dark ? "border-slate-700" : "border-slate-100"
          }`}
        >
          {/* Utilization */}
          <div className="space-y-1.5">
            <UtilizationBar label="CPU" value={curr.cpuUtilization} dark={dark} />
            <UtilizationBar label="Mem" value={curr.memoryUtilization} dark={dark} />
          </div>

          {/* Current instance details */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div>
              <span className={dark ? "text-slate-500" : "text-slate-400"}>
                Resource ID
              </span>
              <p
                className={`truncate ${
                  dark ? "text-slate-300" : "text-slate-600"
                }`}
              >
                {curr.resourceId || "—"}
              </p>
            </div>
            <div>
              <span className={dark ? "text-slate-500" : "text-slate-400"}>
                vCPU
              </span>
              <p className={dark ? "text-slate-300" : "text-slate-600"}>
                {curr.vcpu}
              </p>
            </div>
            <div>
              <span className={dark ? "text-slate-500" : "text-slate-400"}>
                Memory
              </span>
              <p className={dark ? "text-slate-300" : "text-slate-600"}>
                {curr.memory}
              </p>
            </div>
          </div>

          {/* Targets (for MODIFY) */}
          {!isTerminate && rec.targets.length > 0 && (
            <div>
              <span
                className={`block mb-1.5 font-medium ${
                  dark ? "text-slate-400" : "text-slate-500"
                }`}
              >
                Target Options
              </span>
              <div className="space-y-1">
                {rec.targets.map((t, i) => (
                  <div
                    key={i}
                    className={`flex items-center gap-3 px-3 py-2 rounded ${
                      dark ? "bg-slate-700/50" : "bg-slate-50"
                    }`}
                  >
                    <span
                      className={`font-medium ${
                        dark ? "text-slate-200" : "text-slate-700"
                      }`}
                    >
                      {t.instanceType}
                    </span>
                    <span className={dark ? "text-slate-400" : "text-slate-500"}>
                      {t.vcpu} vCPU · {t.memory}
                    </span>
                    <span className="ml-auto">
                      {formatCurrency(t.estimatedMonthlyCost)}/mo
                    </span>
                    <span className="text-green-600 dark:text-green-400 font-semibold">
                      −{formatCurrency(t.estimatedMonthlySavings)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Finding reason codes */}
          {rec.findingReasonCodes.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {rec.findingReasonCodes.map((code) => (
                <span
                  key={code}
                  className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                    dark
                      ? "bg-slate-700 text-slate-300"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {code}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function RightsizingRecommendations({ data, dark }: Props) {
  const { summary, recommendations } = data;

  return (
    <div
      className={`rounded-xl border p-6 ${
        dark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-200"
      }`}
    >
      <div className="flex items-center gap-2 mb-4">
        <Cpu
          size={18}
          className={dark ? "text-indigo-400" : "text-indigo-600"}
        />
        <h3
          className={`text-sm font-semibold ${
            dark ? "text-white" : "text-slate-900"
          }`}
        >
          Rightsizing Recommendations
        </h3>
      </div>

      {summary.totalRecommendations === 0 ? (
        <div
          className={`text-sm py-8 text-center ${
            dark ? "text-slate-500" : "text-slate-400"
          }`}
        >
          <p className="font-medium">No rightsizing recommendations</p>
          <p className="mt-1 text-xs">
            Your EC2 instances are optimally sized.
          </p>
        </div>
      ) : (
        <>
          {/* Summary banner */}
          <div
            className={`rounded-lg px-4 py-3 mb-4 flex items-center justify-between ${
              dark ? "bg-green-900/20 border border-green-800/40" : "bg-green-50 border border-green-200"
            }`}
          >
            <span
              className={`text-sm font-medium ${
                dark ? "text-green-300" : "text-green-800"
              }`}
            >
              {summary.totalRecommendations} recommendation
              {summary.totalRecommendations !== 1 ? "s" : ""}
            </span>
            <span
              className={`text-sm font-semibold ${
                dark ? "text-green-400" : "text-green-700"
              }`}
            >
              Save up to {formatCurrency(summary.estimatedMonthlySavings)}/mo (
              {parseFloat(summary.savingsPercentage).toFixed(1)}%)
            </span>
          </div>

          <div className="space-y-2">
            {recommendations.map((rec, i) => (
              <RecommendationRow key={i} rec={rec} dark={dark} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
