import type { CostExplorerData, DerivedCostData, ServiceCostData, KpiData } from "./types";

const MONTH_ABBR = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function parseDate(dateStr: string): Date {
  return new Date(dateStr + "T00:00:00Z");
}

function formatShortDate(dateStr: string): string {
  const d = parseDate(dateStr);
  return `${MONTH_ABBR[d.getUTCMonth()]} ${d.getUTCDate()}`;
}

function formatFullDate(dateStr: string): string {
  const d = parseDate(dateStr);
  return `${MONTH_ABBR[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

export function formatCurrency(value: number, unit = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: unit,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatDateRange(start: string, end: string): string {
  const s = parseDate(start);
  const e = parseDate(end);
  const sYear = s.getUTCFullYear();
  const eYear = e.getUTCFullYear();

  if (sYear === eYear) {
    return `${formatShortDate(start)} – ${formatShortDate(end)}, ${eYear}`;
  }
  return `${formatFullDate(start)} – ${formatFullDate(end)}`;
}

export function deriveCostData(data: CostExplorerData | null): DerivedCostData | null {
  if (!data || !Array.isArray(data.ResultsByTime) || data.ResultsByTime.length === 0) {
    return null;
  }

  const valid = data.ResultsByTime.filter(
    (r) =>
      r?.TimePeriod?.Start &&
      r?.TimePeriod?.End &&
      r?.Total?.UnblendedCost?.Amount != null
  );

  if (valid.length === 0) return null;

  let totalCost = 0;
  let unit = "USD";
  let isEstimated = false;

  const periods = valid.map((r) => {
    const cost = parseFloat(r.Total.UnblendedCost.Amount);
    const safeCost = isNaN(cost) ? 0 : cost;
    totalCost += safeCost;
    unit = r.Total.UnblendedCost.Unit || unit;
    if (r.Estimated) isEstimated = true;

    const label =
      r.TimePeriod.Start === r.TimePeriod.End
        ? formatShortDate(r.TimePeriod.Start)
        : `${formatShortDate(r.TimePeriod.Start)}–${formatShortDate(r.TimePeriod.End)}`;

    return {
      label,
      cost: safeCost,
      start: r.TimePeriod.Start,
      end: r.TimePeriod.End,
    };
  });

  const allStarts = valid.map((r) => r.TimePeriod.Start).sort();
  const allEnds = valid.map((r) => r.TimePeriod.End).sort();
  const dateRangeStart = allStarts[0];
  const dateRangeEnd = allEnds[allEnds.length - 1];

  const maxCost = Math.max(...periods.map((p) => p.cost));

  return {
    totalCost,
    unit,
    dateRangeStart,
    dateRangeEnd,
    isEstimated,
    periodCount: periods.length,
    periods,
    maxCost,
  };
}

export function deriveServiceData(
  raw: { services: Array<{ name: string; cost: number }> } | null
): ServiceCostData | null {
  if (!raw || !Array.isArray(raw.services) || raw.services.length === 0) return null;

  const sorted = [...raw.services].sort((a, b) => b.cost - a.cost);
  const total = sorted.reduce((sum, s) => sum + s.cost, 0);

  if (sorted.length <= 6) {
    return { services: sorted, total };
  }

  const top5 = sorted.slice(0, 5);
  const otherCost = sorted.slice(5).reduce((sum, s) => sum + s.cost, 0);
  return {
    services: [...top5, { name: "Other", cost: otherCost }],
    total,
  };
}

export function computeKpis(derived: DerivedCostData | null): KpiData | null {
  if (!derived || derived.periods.length === 0) return null;

  const startDate = parseDate(derived.dateRangeStart);
  const endDate = parseDate(derived.dateRangeEnd);
  const dayCount = Math.max(1, Math.round((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)));
  const avgDailyCost = derived.totalCost / dayCount;

  let momChange: number | null = null;
  if (derived.periods.length >= 2) {
    const lastPeriod = derived.periods[derived.periods.length - 1].cost;
    const prevPeriod = derived.periods[derived.periods.length - 2].cost;
    if (prevPeriod > 0) {
      momChange = ((lastPeriod - prevPeriod) / prevPeriod) * 100;
    }
  }

  const peakPeriod = derived.periods.reduce((max, p) => (p.cost > max.cost ? p : max), derived.periods[0]);

  return {
    avgDailyCost,
    momChange,
    peakPeriodLabel: peakPeriod.label,
    peakPeriodCost: peakPeriod.cost,
  };
}
