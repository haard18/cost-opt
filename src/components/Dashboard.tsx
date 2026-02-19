"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { Sun, Moon, RefreshCw } from "lucide-react";
import type {
  CostExplorerData,
  ForecastData,
  FilterState,
  RegionCostData,
  DrilldownData,
  AnomaliesResponse,
  RightsizingData,
  SPCoverageData,
  RICoverageData,
  CostComparisonData,
} from "../lib/types";
import {
  deriveCostData,
  deriveServiceData,
  computeKpis,
  formatDateRange,
} from "../lib/utils";
import { CostHeroCard } from "./CostHeroCard";
import { CostChart } from "./CostChart";
import { MetadataPanel } from "./MetadataPanel";
import { KpiCards } from "./KpiCards";
import { ServiceBreakdown } from "./ServiceBreakdown";
import { DailyTrend } from "./DailyTrend";
import { FilterBar } from "./FilterBar";
import { RegionBreakdown } from "./RegionBreakdown";
import { CostDrilldown } from "./CostDrilldown";
import { SkeletonLoader } from "./SkeletonLoader";
import { AnomalyDetection } from "./AnomalyDetection";
import { RightsizingRecommendations } from "./RightsizingRecommendations";
import { CoverageCards } from "./CoverageCards";
import { CostComparison } from "./CostComparison";
import { DimensionExplorer } from "./DimensionExplorer";

type Granularity = "MONTHLY" | "DAILY";

interface TimeRange {
  label: string;
  monthsBack: number;
  granularity: Granularity;
}

const TIME_RANGES: TimeRange[] = [
  { label: "3 Months", monthsBack: 3, granularity: "MONTHLY" },
  { label: "6 Months", monthsBack: 6, granularity: "MONTHLY" },
  { label: "This Month (Daily)", monthsBack: 0, granularity: "DAILY" },
];

function getTimeRange(monthsBack: number): { start: string; end: string } {
  const now = new Date();
  const end = now.toISOString().split("T")[0];
  const start =
    monthsBack === 0
      ? new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split("T")[0]
      : new Date(now.getFullYear(), now.getMonth() - monthsBack, 1)
          .toISOString()
          .split("T")[0];
  return { start, end };
}

function getComparisonPeriods(monthsBack: number): {
  baselineStart: string;
  baselineEnd: string;
  comparisonStart: string;
  comparisonEnd: string;
} {
  const now = new Date();
  const today = now.toISOString().split("T")[0];

  if (monthsBack === 0) {
    // This Month: baseline = previous full month, comparison = current MTD
    const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)
      .toISOString()
      .split("T")[0];
    const prevMonthEnd = new Date(now.getFullYear(), now.getMonth(), 1)
      .toISOString()
      .split("T")[0];
    const curMonthStart = new Date(now.getFullYear(), now.getMonth(), 1)
      .toISOString()
      .split("T")[0];
    return {
      baselineStart: prevMonthStart,
      baselineEnd: prevMonthEnd,
      comparisonStart: curMonthStart,
      comparisonEnd: today,
    };
  }

  if (monthsBack === 3) {
    // 3 Months: baseline M-3→M-2, comparison M-2→M-1
    const m3 = new Date(now.getFullYear(), now.getMonth() - 3, 1)
      .toISOString()
      .split("T")[0];
    const m2 = new Date(now.getFullYear(), now.getMonth() - 2, 1)
      .toISOString()
      .split("T")[0];
    const m1 = new Date(now.getFullYear(), now.getMonth() - 1, 1)
      .toISOString()
      .split("T")[0];
    return {
      baselineStart: m3,
      baselineEnd: m2,
      comparisonStart: m2,
      comparisonEnd: m1,
    };
  }

  // 6 Months: baseline M-6→M-3, comparison M-3→today
  const m6 = new Date(now.getFullYear(), now.getMonth() - 6, 1)
    .toISOString()
    .split("T")[0];
  const m3 = new Date(now.getFullYear(), now.getMonth() - 3, 1)
    .toISOString()
    .split("T")[0];
  return {
    baselineStart: m6,
    baselineEnd: m3,
    comparisonStart: m3,
    comparisonEnd: today,
  };
}

function buildFilterParams(filters: FilterState): string {
  const parts: string[] = [];
  if (filters.regions.length > 0) {
    parts.push(`regions=${encodeURIComponent(filters.regions.join(","))}`);
  }
  if (filters.services.length > 0) {
    parts.push(`services=${encodeURIComponent(filters.services.join(","))}`);
  }
  if (filters.accounts.length > 0) {
    parts.push(`accounts=${encodeURIComponent(filters.accounts.join(","))}`);
  }
  if (filters.tagKey) {
    parts.push(`tagKey=${encodeURIComponent(filters.tagKey)}`);
    if (filters.tagValues.length > 0) {
      parts.push(`tagValues=${encodeURIComponent(filters.tagValues.join(","))}`);
    }
  }
  return parts.length > 0 ? `&${parts.join("&")}` : "";
}

const EMPTY_FILTERS: FilterState = {
  regions: [],
  services: [],
  accounts: [],
  tagKey: null,
  tagValues: [],
};

export function Dashboard() {
  const [dark, setDark] = useState(false);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<CostExplorerData | null>(null);
  const [dailyData, setDailyData] = useState<CostExplorerData | null>(null);
  const [serviceRaw, setServiceRaw] = useState<{ services: Array<{ name: string; cost: number }> } | null>(null);
  const [forecast, setForecast] = useState<ForecastData | null>(null);
  const [regionData, setRegionData] = useState<RegionCostData | null>(null);
  const [drilldownData, setDrilldownData] = useState<DrilldownData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [rangeIndex, setRangeIndex] = useState(0);
  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTERS);

  // New section state
  const [anomalyData, setAnomalyData] = useState<AnomaliesResponse | null>(null);
  const [rightsizingData, setRightsizingData] = useState<RightsizingData | null>(null);
  const [spCoverage, setSpCoverage] = useState<SPCoverageData | null>(null);
  const [riCoverage, setRiCoverage] = useState<RICoverageData | null>(null);
  const [comparisonData, setComparisonData] = useState<CostComparisonData | null>(null);

  // Available options for filter dropdowns
  const [availableRegions, setAvailableRegions] = useState<string[]>([]);
  const [availableServices, setAvailableServices] = useState<string[]>([]);
  const [availableAccounts, setAvailableAccounts] = useState<Array<{ value: string; label: string }>>([]);
  const [availableTagKeys, setAvailableTagKeys] = useState<string[]>([]);
  const [availableTagValues, setAvailableTagValues] = useState<string[]>([]);

  const filterOptionsLoaded = useRef(false);

  // Fetch available filter options (unfiltered) on mount and range change
  const fetchFilterOptions = useCallback(async (range: TimeRange) => {
    const { start, end } = getTimeRange(range.monthsBack);
    try {
      const [regionRes, serviceRes, accountRes, tagRes] = await Promise.all([
        fetch(`/api/costs/by-region?start=${start}&end=${end}`),
        fetch(`/api/costs/by-service?start=${start}&end=${end}`),
        fetch(`/api/costs/accounts?start=${start}&end=${end}`),
        fetch(`/api/costs/tags?start=${start}&end=${end}`),
      ]);

      if (regionRes.ok) {
        const regionJson = await regionRes.json();
        if (Array.isArray(regionJson.regions)) {
          setAvailableRegions(regionJson.regions.map((r: { name: string }) => r.name));
        }
      }
      if (serviceRes.ok) {
        const serviceJson = await serviceRes.json();
        if (Array.isArray(serviceJson.services)) {
          setAvailableServices(serviceJson.services.map((s: { name: string }) => s.name));
        }
      }
      if (accountRes.ok) {
        const accountJson = await accountRes.json();
        if (Array.isArray(accountJson.accounts)) {
          setAvailableAccounts(accountJson.accounts);
        }
      }
      if (tagRes.ok) {
        const tagJson = await tagRes.json();
        if (Array.isArray(tagJson.keys)) {
          setAvailableTagKeys(tagJson.keys);
        }
      }
      filterOptionsLoaded.current = true;
    } catch {
      // Non-critical
    }
  }, []);

  const handleTagKeyChange = useCallback(
    async (key: string | null) => {
      setFilters((prev) => ({ ...prev, tagKey: key, tagValues: [] }));
      setAvailableTagValues([]);

      if (!key) return;

      const { start, end } = getTimeRange(TIME_RANGES[rangeIndex].monthsBack);
      try {
        const res = await fetch(
          `/api/costs/tags?start=${start}&end=${end}&tagKey=${encodeURIComponent(key)}`
        );
        if (res.ok) {
          const json = await res.json();
          if (Array.isArray(json.values)) {
            setAvailableTagValues(json.values);
          }
        }
      } catch {
        // Non-critical
      }
    },
    [rangeIndex]
  );

  const fetchAll = useCallback(async (range: TimeRange, activeFilters: FilterState) => {
    setLoading(true);
    setError(null);
    const { start, end } = getTimeRange(range.monthsBack);
    const fp = buildFilterParams(activeFilters);

    try {
      const requests: Promise<Response>[] = [
        // 0: Main cost data
        fetch(`/api/costs?start=${start}&end=${end}&granularity=${range.granularity}${fp}`),
        // 1: Service breakdown
        fetch(`/api/costs/by-service?start=${start}&end=${end}${fp}`),
        // 2: Forecast
        fetch(`/api/costs/forecast?x=1${fp}`),
        // 3: Region breakdown
        fetch(`/api/costs/by-region?start=${start}&end=${end}${fp}`),
        // 4: Drilldown (service + usage type)
        fetch(`/api/costs/drilldown?start=${start}&end=${end}${fp}`),
      ];

      // 5: Daily trend (if main isn't already daily)
      if (range.granularity !== "DAILY") {
        requests.push(fetch(`/api/costs?start=${start}&end=${end}&granularity=DAILY${fp}`));
      }

      const responses = await Promise.all(requests);

      // 0: Main costs (critical)
      if (!responses[0].ok) {
        const body = await responses[0].json();
        throw new Error(body.error || `HTTP ${responses[0].status}`);
      }
      const costJson = await responses[0].json();
      setData(costJson);

      // 1: Service breakdown
      if (responses[1].ok) {
        setServiceRaw(await responses[1].json());
      } else {
        setServiceRaw(null);
      }

      // 2: Forecast
      if (responses[2].ok) {
        setForecast(await responses[2].json());
      } else {
        setForecast(null);
      }

      // 3: Region breakdown
      if (responses[3].ok) {
        const regionJson = await responses[3].json();
        if (Array.isArray(regionJson.regions)) {
          const total = regionJson.regions.reduce((s: number, r: { cost: number }) => s + r.cost, 0);
          setRegionData({ regions: regionJson.regions, total });
        } else {
          setRegionData(null);
        }
      } else {
        setRegionData(null);
      }

      // 4: Drilldown
      if (responses[4].ok) {
        setDrilldownData(await responses[4].json());
      } else {
        setDrilldownData(null);
      }

      // 5: Daily data
      if (range.granularity === "DAILY") {
        setDailyData(costJson);
      } else if (responses[5]?.ok) {
        setDailyData(await responses[5].json());
      } else {
        setDailyData(null);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to fetch");
    } finally {
      setLoading(false);
    }

    // Fetch new sections independently (non-blocking, fail independently)
    const { start: anomalyStart, end: anomalyEnd } = getTimeRange(3);

    // Anomalies
    fetch(`/api/costs/anomalies?start=${anomalyStart}&end=${anomalyEnd}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d) setAnomalyData(d); })
      .catch(() => setAnomalyData(null));

    // Rightsizing
    fetch(`/api/costs/rightsizing`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d) setRightsizingData(d); })
      .catch(() => setRightsizingData(null));

    // SP Coverage
    fetch(`/api/costs/coverage/savings-plans?start=${start}&end=${end}${fp}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d) setSpCoverage(d); })
      .catch(() => setSpCoverage(null));

    // RI Coverage
    fetch(`/api/costs/coverage/reservations?start=${start}&end=${end}${fp}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d) setRiCoverage(d); })
      .catch(() => setRiCoverage(null));

    // Cost Comparison
    const comp = getComparisonPeriods(range.monthsBack);
    fetch(
      `/api/costs/comparison?baselineStart=${comp.baselineStart}&baselineEnd=${comp.baselineEnd}&comparisonStart=${comp.comparisonStart}&comparisonEnd=${comp.comparisonEnd}${fp}`
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d) setComparisonData(d); })
      .catch(() => setComparisonData(null));
  }, []);

  // Fetch data when range or filters change
  useEffect(() => {
    fetchAll(TIME_RANGES[rangeIndex], filters);
  }, [rangeIndex, filters, fetchAll]);

  // Fetch filter options when range changes (unfiltered)
  useEffect(() => {
    fetchFilterOptions(TIME_RANGES[rangeIndex]);
  }, [rangeIndex, fetchFilterOptions]);

  useEffect(() => {
    if (dark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [dark]);

  const derived = deriveCostData(data);
  const dailyDerived = deriveCostData(dailyData);
  const serviceData = deriveServiceData(serviceRaw);
  const kpis = computeKpis(derived);

  const headerDateRange =
    derived
      ? formatDateRange(derived.dateRangeStart, derived.dateRangeEnd)
      : null;

  const hasActiveFilters =
    filters.regions.length > 0 ||
    filters.services.length > 0 ||
    filters.accounts.length > 0 ||
    filters.tagKey !== null;

  const { start: currentStart, end: currentEnd } = getTimeRange(TIME_RANGES[rangeIndex].monthsBack);
  const currentFilterParams = buildFilterParams(filters);

  return (
    <div className={`min-h-screen transition-colors duration-300 ${dark ? "bg-slate-950" : "bg-slate-50"}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">

        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className={`text-2xl font-bold tracking-tight ${dark ? "text-white" : "text-slate-900"}`}>
              AWS Cost Dashboard
            </h1>
            {headerDateRange && (
              <p className={`text-sm mt-0.5 flex items-center gap-2 ${dark ? "text-slate-400" : "text-slate-500"}`}>
                {headerDateRange}
                {hasActiveFilters && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 text-xs font-semibold border border-indigo-200 dark:border-indigo-700/50">
                    Filtered
                  </span>
                )}
                {derived?.isEstimated && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-xs font-semibold border border-amber-200 dark:border-amber-700/50">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 inline-block" />
                    Estimated
                  </span>
                )}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <div className={`flex items-center rounded-lg border overflow-hidden text-xs font-medium ${dark ? "border-slate-700" : "border-slate-200"}`}>
              {TIME_RANGES.map((range, i) => (
                <button
                  key={range.label}
                  onClick={() => setRangeIndex(i)}
                  className={`px-3 py-2 transition-colors ${
                    rangeIndex === i
                      ? "bg-indigo-600 text-white"
                      : dark
                      ? "bg-slate-800 text-slate-400 hover:text-slate-200"
                      : "bg-white text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {range.label}
                </button>
              ))}
            </div>

            <button
              onClick={() => fetchAll(TIME_RANGES[rangeIndex], filters)}
              disabled={loading}
              className={`p-2 rounded-lg border transition-all hover:scale-105 active:scale-95 ${
                dark
                  ? "bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700"
                  : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
              } ${loading ? "animate-spin" : ""}`}
              aria-label="Refresh data"
            >
              <RefreshCw size={16} />
            </button>

            <button
              onClick={() => setDark((d) => !d)}
              className={`p-2 rounded-lg border transition-all hover:scale-105 active:scale-95 ${
                dark
                  ? "bg-slate-800 border-slate-700 text-amber-400 hover:bg-slate-700"
                  : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
              aria-label="Toggle dark mode"
            >
              {dark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <FilterBar
          filters={filters}
          onFiltersChange={setFilters}
          availableRegions={availableRegions}
          availableServices={availableServices}
          availableAccounts={availableAccounts}
          availableTagKeys={availableTagKeys}
          availableTagValues={availableTagValues}
          onTagKeyChange={handleTagKeyChange}
          dark={dark}
        />

        {/* Content */}
        {loading ? (
          <SkeletonLoader />
        ) : error ? (
          <div className={`rounded-xl border p-16 text-center ${dark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-200"}`}>
            <p className={`text-lg font-semibold mb-2 ${dark ? "text-slate-300" : "text-slate-600"}`}>
              Failed to load cost data
            </p>
            <p className={`text-sm mb-4 ${dark ? "text-slate-500" : "text-slate-400"}`}>
              {error}
            </p>
            <button
              onClick={() => fetchAll(TIME_RANGES[rangeIndex], filters)}
              className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors"
            >
              Retry
            </button>
          </div>
        ) : !derived ? (
          <div className={`rounded-xl border p-16 text-center ${dark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-200"}`}>
            <p className={`text-lg font-semibold mb-2 ${dark ? "text-slate-300" : "text-slate-600"}`}>
              No cost data available.
            </p>
            <p className={`text-sm ${dark ? "text-slate-500" : "text-slate-400"}`}>
              {hasActiveFilters
                ? "No results match the selected filters. Try removing some filters."
                : "No results returned from AWS Cost Explorer for this time range."}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Hero Card */}
            <CostHeroCard data={derived} loading={loading} />

            {/* KPI Cards Row */}
            {kpis && (
              <KpiCards kpis={kpis} forecast={forecast} unit={derived.unit} dark={dark} />
            )}

            {/* Cost by Period + Service Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <CostChart data={derived} dark={dark} />
              </div>
              <div>
                {serviceData ? (
                  <ServiceBreakdown data={serviceData} unit={derived.unit} dark={dark} />
                ) : (
                  <MetadataPanel data={derived} dark={dark} />
                )}
              </div>
            </div>

            {/* Daily Trend + Region Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                {dailyDerived && dailyDerived.periods.length > 1 ? (
                  <DailyTrend data={dailyDerived} dark={dark} />
                ) : (
                  <div className={`rounded-xl border p-6 h-full flex items-center justify-center ${
                    dark ? "bg-slate-800 border-slate-700" : "bg-white border-slate-200"
                  }`}>
                    <p className={`text-sm ${dark ? "text-slate-500" : "text-slate-400"}`}>
                      Daily trend data not available for this range.
                    </p>
                  </div>
                )}
              </div>
              <div>
                {regionData && regionData.regions.length > 0 ? (
                  <RegionBreakdown data={regionData} unit={derived.unit} dark={dark} />
                ) : (
                  <MetadataPanel data={derived} dark={dark} />
                )}
              </div>
            </div>

            {/* Cost Drilldown — full width */}
            {drilldownData && drilldownData.services.length > 0 && (
              <CostDrilldown data={drilldownData} unit={derived.unit} dark={dark} />
            )}

            {/* Anomaly Alerts — full width */}
            {anomalyData && (
              <AnomalyDetection anomalies={anomalyData.anomalies} dark={dark} />
            )}

            {/* Cost Comparison Drivers — full width */}
            {comparisonData && (
              <CostComparison data={comparisonData} dark={dark} />
            )}

            {/* Coverage: SP + RI side by side */}
            <CoverageCards spData={spCoverage} riData={riCoverage} dark={dark} />

            {/* Rightsizing Recommendations — full width */}
            {rightsizingData && (
              <RightsizingRecommendations data={rightsizingData} dark={dark} />
            )}

            {/* Dimension Explorer — full width, lazy-loaded */}
            <DimensionExplorer
              start={currentStart}
              end={currentEnd}
              filterParams={currentFilterParams}
              availableTagKeys={availableTagKeys}
              dark={dark}
            />

            {/* Metadata Panel — always show at the bottom */}
            {(regionData || serviceData) && (
              <MetadataPanel data={derived} dark={dark} />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
