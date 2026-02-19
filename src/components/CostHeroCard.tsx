"use client";

import { useEffect, useState } from "react";
import { useCountUp } from "../hooks/useCountUp";
import { formatDateRange } from "../lib/utils";
import type { DerivedCostData } from "../lib/types";

interface Props {
  data: DerivedCostData;
  loading: boolean;
}

export function CostHeroCard({ data, loading }: Props) {
  const [triggered, setTriggered] = useState(false);

  useEffect(() => {
    if (!loading) {
      setTriggered(false);
      const t = setTimeout(() => setTriggered(true), 50);
      return () => clearTimeout(t);
    }
  }, [data.totalCost, loading]);

  const animatedValue = useCountUp(data.totalCost, triggered);

  const formatted = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: data.unit,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(animatedValue);

  return (
    <div className="relative group rounded-xl overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-500 to-slate-700 shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 p-8 text-white">
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg,transparent,transparent 24px,rgba(255,255,255,.3) 24px,rgba(255,255,255,.3) 25px),repeating-linear-gradient(90deg,transparent,transparent 24px,rgba(255,255,255,.3) 24px,rgba(255,255,255,.3) 25px)",
        }}
      />

      <div className="relative z-10 flex flex-col items-center text-center gap-3">
        <p className="text-indigo-200 text-sm font-medium tracking-widest uppercase">
          Total Cost
        </p>

        <p className="text-5xl font-bold tabular-nums tracking-tight">
          {formatted}
        </p>

        <p className="text-indigo-200 text-sm">
          {formatDateRange(data.dateRangeStart, data.dateRangeEnd)}
        </p>

        {data.isEstimated && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-300 text-xs font-semibold tracking-wide">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" />
            Estimated
          </span>
        )}
      </div>
    </div>
  );
}
