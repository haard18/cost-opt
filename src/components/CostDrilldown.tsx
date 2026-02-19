"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, AlertTriangle } from "lucide-react";
import type { DrilldownData, ServiceDrilldown } from "../lib/types";
import { formatCurrency } from "../lib/utils";

interface Props {
  data: DrilldownData;
  unit: string;
  dark: boolean;
}

const SERVICE_COLORS = [
  "#6366f1", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6",
  "#ec4899", "#14b8a6", "#f97316", "#06b6d4", "#84cc16",
];

function ServiceRow({
  service,
  index,
  unit,
  grandTotal,
  dark,
}: {
  service: ServiceDrilldown;
  index: number;
  unit: string;
  grandTotal: number;
  dark: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const pct = grandTotal > 0 ? (service.totalCost / grandTotal) * 100 : 0;
  const color = SERVICE_COLORS[index % SERVICE_COLORS.length];
  const isHighCost = pct >= 25;

  return (
    <div className={`border-b last:border-0 ${dark ? "border-slate-700" : "border-slate-100"}`}>
      {/* Service header row */}
      <button
        onClick={() => setExpanded(!expanded)}
        className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${
          dark ? "hover:bg-slate-750" : "hover:bg-slate-50"
        }`}
        style={{ backgroundColor: expanded ? (dark ? "rgba(30,41,59,0.5)" : "rgba(241,245,249,0.5)") : undefined }}
      >
        <span className="text-slate-400 flex-shrink-0">
          {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        </span>

        <span
          className="w-2.5 h-2.5 rounded-sm flex-shrink-0"
          style={{ backgroundColor: color }}
        />

        <span className={`flex-1 text-sm font-medium truncate ${dark ? "text-slate-200" : "text-slate-800"}`}>
          {service.service}
          {isHighCost && (
            <AlertTriangle size={12} className="inline ml-1.5 text-amber-500" />
          )}
        </span>

        <span className={`text-xs tabular-nums ${dark ? "text-slate-400" : "text-slate-500"}`}>
          {service.usageTypes.length} usage type{service.usageTypes.length !== 1 ? "s" : ""}
        </span>

        {/* Cost bar */}
        <div className="w-28 flex-shrink-0">
          <div className={`h-2 rounded-full ${dark ? "bg-slate-700" : "bg-slate-100"}`}>
            <div
              className="h-2 rounded-full transition-all duration-500"
              style={{ width: `${pct}%`, backgroundColor: color }}
            />
          </div>
        </div>

        <span className={`text-sm tabular-nums font-semibold w-24 text-right ${dark ? "text-slate-200" : "text-slate-800"}`}>
          {formatCurrency(service.totalCost, unit)}
        </span>

        <span className={`text-xs tabular-nums w-14 text-right ${dark ? "text-slate-500" : "text-slate-400"}`}>
          {pct.toFixed(1)}%
        </span>
      </button>

      {/* Expanded usage types */}
      {expanded && (
        <div className={`pb-2 ${dark ? "bg-slate-900/30" : "bg-slate-50/50"}`}>
          {/* Column headers */}
          <div className="flex items-center gap-3 px-4 py-1.5">
            <span className="w-[14px] flex-shrink-0" />
            <span className="w-2.5 flex-shrink-0" />
            <span className={`flex-1 text-[10px] uppercase tracking-wider font-semibold ${dark ? "text-slate-500" : "text-slate-400"}`}>
              Usage Type
            </span>
            <span className={`w-28 flex-shrink-0 text-[10px] uppercase tracking-wider font-semibold ${dark ? "text-slate-500" : "text-slate-400"}`}>
              Share
            </span>
            <span className={`w-24 text-right text-[10px] uppercase tracking-wider font-semibold ${dark ? "text-slate-500" : "text-slate-400"}`}>
              Cost
            </span>
            <span className={`w-14 text-right text-[10px] uppercase tracking-wider font-semibold ${dark ? "text-slate-500" : "text-slate-400"}`}>
              % Total
            </span>
          </div>

          {service.usageTypes.map((ut) => {
            const utPctOfService = service.totalCost > 0 ? (ut.cost / service.totalCost) * 100 : 0;
            const utPctOfTotal = grandTotal > 0 ? (ut.cost / grandTotal) * 100 : 0;

            return (
              <div
                key={ut.name}
                className={`flex items-center gap-3 px-4 py-1.5 text-xs ${
                  dark ? "text-slate-400" : "text-slate-600"
                }`}
              >
                <span className="w-[14px] flex-shrink-0" />
                <span className="w-2.5 flex-shrink-0" />

                <span className="flex-1 truncate font-mono text-[11px]" title={ut.name}>
                  {ut.name}
                </span>

                <div className="w-28 flex-shrink-0">
                  <div className={`h-1.5 rounded-full ${dark ? "bg-slate-700" : "bg-slate-200"}`}>
                    <div
                      className="h-1.5 rounded-full transition-all duration-500"
                      style={{
                        width: `${utPctOfService}%`,
                        backgroundColor: color,
                        opacity: 0.6,
                      }}
                    />
                  </div>
                </div>

                <span className="tabular-nums w-24 text-right font-medium">
                  {formatCurrency(ut.cost, unit)}
                </span>

                <span className={`tabular-nums w-14 text-right ${dark ? "text-slate-500" : "text-slate-400"}`}>
                  {utPctOfTotal.toFixed(2)}%
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function CostDrilldown({ data, unit, dark }: Props) {
  const [showAll, setShowAll] = useState(false);
  const displayServices = showAll ? data.services : data.services.slice(0, 10);
  const hasMore = data.services.length > 10;

  return (
    <div
      className={`rounded-xl border overflow-hidden ${
        dark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-200"
      }`}
    >
      <div className="px-6 pt-6 pb-3 flex items-center justify-between">
        <div>
          <p className={`text-sm font-semibold ${dark ? "text-slate-300" : "text-slate-600"}`}>
            Cost Drilldown
          </p>
          <p className={`text-xs mt-0.5 ${dark ? "text-slate-500" : "text-slate-400"}`}>
            Click a service to expand usage types — see exactly what&apos;s costing you
          </p>
        </div>
        <span className={`text-sm font-bold tabular-nums ${dark ? "text-white" : "text-slate-900"}`}>
          {formatCurrency(data.total, unit)}
        </span>
      </div>

      <div>
        {displayServices.map((service, i) => (
          <ServiceRow
            key={service.service}
            service={service}
            index={i}
            unit={unit}
            grandTotal={data.total}
            dark={dark}
          />
        ))}
      </div>

      {hasMore && (
        <button
          onClick={() => setShowAll(!showAll)}
          className={`w-full py-3 text-xs font-medium transition-colors ${
            dark
              ? "text-indigo-400 hover:bg-slate-700/50"
              : "text-indigo-600 hover:bg-slate-50"
          }`}
        >
          {showAll ? "Show less" : `Show all ${data.services.length} services`}
        </button>
      )}
    </div>
  );
}
