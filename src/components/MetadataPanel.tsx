"use client";

import { useState } from "react";
import { Info } from "lucide-react";
import type { DerivedCostData } from "../lib/types";

interface Props {
  data: DerivedCostData;
  dark: boolean;
}

const UNBLENDED_TOOLTIP =
  "Unblended costs represent the actual charges before any consolidated billing discounts or credits are applied.";

function MetaRow({
  label,
  value,
  dot,
  tooltip,
  dark,
}: {
  label: string;
  value: React.ReactNode;
  dot?: "green" | "amber";
  tooltip?: string;
  dark: boolean;
}) {
  const [showTip, setShowTip] = useState(false);

  return (
    <div className="flex items-start justify-between gap-4 py-3 border-b last:border-0 border-slate-100 dark:border-slate-700">
      <div className="flex items-center gap-1.5">
        <span
          className={`text-sm ${dark ? "text-slate-400" : "text-slate-500"}`}
        >
          {label}
        </span>
        {tooltip && (
          <div className="relative">
            <button
              onMouseEnter={() => setShowTip(true)}
              onMouseLeave={() => setShowTip(false)}
              className="text-slate-400 hover:text-indigo-500 transition-colors"
              aria-label="More info"
            >
              <Info size={13} />
            </button>
            {showTip && (
              <div
                className={`absolute left-5 top-0 z-20 w-64 rounded-lg px-3 py-2 text-xs shadow-xl border ${
                  dark
                    ? "bg-slate-700 border-slate-600 text-slate-200"
                    : "bg-white border-slate-200 text-slate-700"
                }`}
              >
                {tooltip}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-1.5 text-right">
        {dot && (
          <span
            className={`w-2 h-2 rounded-full flex-shrink-0 ${
              dot === "green" ? "bg-emerald-500" : "bg-amber-500"
            }`}
          />
        )}
        <span
          className={`text-sm font-medium ${
            dark ? "text-slate-200" : "text-slate-800"
          }`}
        >
          {value}
        </span>
      </div>
    </div>
  );
}

export function MetadataPanel({ data, dark }: Props) {
  return (
    <div
      className={`rounded-xl border p-6 h-full ${
        dark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-200"
      }`}
    >
      <p
        className={`text-sm font-semibold mb-2 ${
          dark ? "text-slate-300" : "text-slate-600"
        }`}
      >
        Details
      </p>

      <MetaRow
        label="Status"
        value={data.isEstimated ? "Estimated" : "Finalized"}
        dot={data.isEstimated ? "amber" : "green"}
        dark={dark}
      />
      <MetaRow
        label="Periods"
        value={data.periodCount}
        dark={dark}
      />
      <MetaRow
        label="Last updated"
        value={new Date().toLocaleString()}
        dark={dark}
      />
      <MetaRow
        label="Cost type"
        value="UnblendedCost"
        tooltip={UNBLENDED_TOOLTIP}
        dark={dark}
      />
      <MetaRow
        label="Region"
        value="All Regions"
        dark={dark}
      />
    </div>
  );
}
