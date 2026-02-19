export interface TimePeriod {
  Start: string;
  End: string;
}

export interface CostAmount {
  Amount: string;
  Unit: string;
}

export interface ResultByTime {
  TimePeriod: TimePeriod;
  Total: {
    UnblendedCost: CostAmount;
  };
  Estimated?: boolean;
}

export interface CostExplorerData {
  ResultsByTime: ResultByTime[];
}

export interface DerivedCostData {
  totalCost: number;
  unit: string;
  dateRangeStart: string;
  dateRangeEnd: string;
  isEstimated: boolean;
  periodCount: number;
  periods: Array<{
    label: string;
    cost: number;
    start: string;
    end: string;
  }>;
  maxCost: number;
}

export interface ServiceCostItem {
  name: string;
  cost: number;
}

export interface ServiceCostData {
  services: ServiceCostItem[];
  total: number;
}

export interface ForecastData {
  forecastedTotal: number;
  start: string;
  end: string;
}

export interface KpiData {
  avgDailyCost: number;
  momChange: number | null;
  peakPeriodLabel: string;
  peakPeriodCost: number;
}

export interface FilterState {
  regions: string[];
  services: string[];
  accounts: string[];
  tagKey: string | null;
  tagValues: string[];
}

// --- Anomaly Detection ---

export interface AnomalyRootCause {
  Service?: string;
  Region?: string;
  LinkedAccount?: string;
  UsageType?: string;
}

export interface AnomalyData {
  anomalyId: string;
  startDate: string;
  endDate: string;
  rootCauses: AnomalyRootCause[];
  anomalyScore: number;
  maxScore: number;
  totalImpact: number;
  totalActualSpend: number;
  totalExpectedSpend: number;
  dimensionValue: string;
}

export interface AnomaliesResponse {
  anomalies: AnomalyData[];
}

// --- Rightsizing ---

export interface RightsizingInstance {
  resourceId: string;
  instanceName: string;
  instanceType: string;
  region: string;
  platform: string;
  vcpu: string;
  memory: string;
  monthlyCost: string;
  cpuUtilization: string;
  memoryUtilization: string;
}

export interface RightsizingTarget {
  instanceType: string;
  estimatedMonthlyCost: string;
  estimatedMonthlySavings: string;
  vcpu: string;
  memory: string;
}

export interface RightsizingRecommendation {
  currentInstance: RightsizingInstance;
  rightsizingType: "TERMINATE" | "MODIFY";
  targets: RightsizingTarget[];
  estimatedMonthlySavings: string;
  findingReasonCodes: string[];
}

export interface RightsizingSummary {
  totalRecommendations: number;
  estimatedMonthlySavings: string;
  savingsPercentage: string;
  currency: string;
}

export interface RightsizingData {
  summary: RightsizingSummary;
  recommendations: RightsizingRecommendation[];
}

// --- Coverage ---

export interface SPCoveragePeriod {
  start: string;
  end: string;
  spendCovered: number;
  onDemandCost: number;
  totalCost: number;
  coveragePercentage: number;
}

export interface SPCoverageData {
  periods: SPCoveragePeriod[];
  averageCoverage: number;
}

export interface RICoveragePeriod {
  start: string;
  end: string;
  onDemandHours: number;
  reservedHours: number;
  totalRunningHours: number;
  coveragePercentage: number;
  onDemandCost: number;
}

export interface RICoverageData {
  periods: RICoveragePeriod[];
  averageCoverage: number;
}

// --- Cost Comparison ---

export interface CostDriver {
  type: string;
  name: string;
  baselineAmount: number;
  comparisonAmount: number;
  difference: number;
  unit: string;
}

export interface CostComparisonData {
  baselinePeriod: { start: string; end: string };
  comparisonPeriod: { start: string; end: string };
  totals: {
    baselineAmount: number;
    comparisonAmount: number;
    difference: number;
    unit: string;
  };
  drivers: CostDriver[];
  unavailable?: boolean;
}

// --- Dimension Explorer ---

export interface DimensionItem {
  name: string;
  cost: number;
}

export interface DimensionExplorerData {
  dimension: string;
  items: DimensionItem[];
  total: number;
}

export interface RegionCostItem {
  name: string;
  cost: number;
}

export interface RegionCostData {
  regions: RegionCostItem[];
  total: number;
}

export interface UsageTypeItem {
  name: string;
  cost: number;
}

export interface ServiceDrilldown {
  service: string;
  totalCost: number;
  usageTypes: UsageTypeItem[];
}

export interface DrilldownData {
  services: ServiceDrilldown[];
  total: number;
}
