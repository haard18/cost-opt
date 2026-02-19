"use client";

import { useState, useEffect, useCallback } from "react";
import { Layers } from "lucide-react";
import type { DimensionExplorerData } from "../lib/types";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

interface Props {
  start: string;
  end: string;
  filterParams: string;
  availableTagKeys: string[];
  dark: boolean;
}

type DimensionTab = "LINKED_ACCOUNT" | "OPERATION" | "INSTANCE_TYPE" | "TAG";

const TABS: { key: DimensionTab; label: string }[] = [
  { key: "LINKED_ACCOUNT", label: "Account" },
  { key: "OPERATION", label: "Operation" },
  { key: "INSTANCE_TYPE", label: "Instance Type" },
  { key: "TAG", label: "Tag" },
];

const COLORS = [
  "#6366f1", "#8b5cf6", "#a78bfa", "#c4b5fd", "#ddd6fe",
  "#818cf8", "#6d28d9", "#7c3aed", "#4f46e5", "#4338ca",
  "#3730a3", "#312e81", "#5b21b6", "#2e1065", "#1e1b4b",
];

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function InlineSkeleton({ dark }: { dark: boolean }) {
  return (
    <div className="animate-pulse space-y-3 py-4">
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="flex items-center gap-3">
          <div
            className={`h-4 rounded flex-1 ${
              dark ? "bg-slate-700" : "bg-slate-200"
            }`}
          />
          <div
            className={`h-4 rounded w-20 ${
              dark ? "bg-slate-700" : "bg-slate-200"
            }`}
          />
        </div>
      ))}
    </div>
  );
}

export function DimensionExplorer({
  start,
  end,
  filterParams,
  availableTagKeys,
  dark,
}: Props) {
  const [activeTab, setActiveTab] = useState<DimensionTab>("LINKED_ACCOUNT");
  const [dimTagKey, setDimTagKey] = useState<string>("");
  const [data, setData] = useState<DimensionExplorerData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDimension = useCallback(async () => {
    if (activeTab === "TAG" && !dimTagKey) {
      setData(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      let url = `/api/costs/dimensions?start=${start}&end=${end}&dimension=${activeTab}${filterParams}`;
      if (activeTab === "TAG" && dimTagKey) {
        url += `&dimTagKey=${encodeURIComponent(dimTagKey)}`;
      }

      const res = await fetch(url);
      if (!res.ok) {
        const body = await res.json();
        throw new Error(body.error || `HTTP ${res.status}`);
      }
      setData(await res.json());
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to fetch");
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [activeTab, dimTagKey, start, end, filterParams]);

  useEffect(() => {
    fetchDimension();
  }, [fetchDimension]);

  // Prepare chart data — top 15, rest as "Other"
  const chartItems = (() => {
    if (!data || data.items.length === 0) return [];
    const top = data.items.slice(0, 15);
    const rest = data.items.slice(15);
    if (rest.length > 0) {
      const otherCost = rest.reduce((s, i) => s + i.cost, 0);
      top.push({ name: "Other", cost: Math.round(otherCost * 100) / 100 });
    }
    return top;
  })();

  return (
    <div
      className={`rounded-xl border p-6 ${
        dark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-200"
      }`}
    >
      <div className="flex items-center gap-2 mb-4">
        <Layers
          size={18}
          className={dark ? "text-violet-400" : "text-violet-600"}
        />
        <h3
          className={`text-sm font-semibold ${
            dark ? "text-white" : "text-slate-900"
          }`}
        >
          Dimension Explorer
        </h3>
      </div>

      {/* Tab bar */}
      <div className="flex items-center gap-1 mb-4">
        <div
          className={`flex items-center rounded-lg border overflow-hidden text-xs font-medium ${
            dark ? "border-slate-700" : "border-slate-200"
          }`}
        >
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-3 py-2 transition-colors ${
                activeTab === tab.key
                  ? "bg-indigo-600 text-white"
                  : dark
                  ? "bg-slate-800 text-slate-400 hover:text-slate-200"
                  : "bg-white text-slate-500 hover:text-slate-800"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tag key selector (only when TAG tab active) */}
        {activeTab === "TAG" && (
          <select
            value={dimTagKey}
            onChange={(e) => setDimTagKey(e.target.value)}
            className={`ml-2 px-3 py-2 rounded-lg border text-xs ${
              dark
                ? "bg-slate-800 border-slate-700 text-slate-300"
                : "bg-white border-slate-200 text-slate-700"
            }`}
          >
            <option value="">Select tag key...</option>
            {availableTagKeys.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Content */}
      {loading ? (
        <InlineSkeleton dark={dark} />
      ) : error ? (
        <p
          className={`text-sm text-center py-6 ${
            dark ? "text-red-400" : "text-red-500"
          }`}
        >
          {error}
        </p>
      ) : activeTab === "TAG" && !dimTagKey ? (
        <p
          className={`text-sm text-center py-6 ${
            dark ? "text-slate-500" : "text-slate-400"
          }`}
        >
          Select a tag key to explore costs by tag.
        </p>
      ) : !data || chartItems.length === 0 ? (
        <p
          className={`text-sm text-center py-6 ${
            dark ? "text-slate-500" : "text-slate-400"
          }`}
        >
          No data available for this dimension.
        </p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Horizontal bar chart */}
          <div style={{ height: Math.max(chartItems.length * 32, 200) }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartItems}
                layout="vertical"
                margin={{ left: 10, right: 20, top: 0, bottom: 0 }}
              >
                <XAxis type="number" hide />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={140}
                  tick={{
                    fontSize: 11,
                    fill: dark ? "#94a3b8" : "#64748b",
                  }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: dark ? "#1e293b" : "#fff",
                    border: `1px solid ${dark ? "#334155" : "#e2e8f0"}`,
                    borderRadius: "8px",
                    fontSize: "11px",
                  }}
                  formatter={(value: number | undefined) => [formatCurrency(value ?? 0), "Cost"]}
                />
                <Bar dataKey="cost" radius={[0, 4, 4, 0]}>
                  {chartItems.map((_, i) => (
                    <Cell
                      key={i}
                      fill={COLORS[i % COLORS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* List */}
          <div className="space-y-1.5 text-xs">
            {chartItems.map((item, i) => {
              const pct = data.total > 0 ? (item.cost / data.total) * 100 : 0;
              return (
                <div
                  key={item.name}
                  className={`flex items-center gap-2 px-3 py-2 rounded ${
                    dark ? "hover:bg-slate-700/50" : "hover:bg-slate-50"
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: COLORS[i % COLORS.length] }}
                  />
                  <span
                    className={`flex-1 truncate ${
                      dark ? "text-slate-200" : "text-slate-700"
                    }`}
                  >
                    {item.name}
                  </span>
                  <span
                    className={`font-medium ${
                      dark ? "text-slate-300" : "text-slate-600"
                    }`}
                  >
                    {formatCurrency(item.cost)}
                  </span>
                  <span
                    className={`w-12 text-right ${
                      dark ? "text-slate-500" : "text-slate-400"
                    }`}
                  >
                    {pct.toFixed(1)}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
